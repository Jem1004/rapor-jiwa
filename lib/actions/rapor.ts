"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { raporJiwa, raporJiwaItem, siswa, kelas } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth-helpers";
import { getKodeElemenSah } from "@/lib/db/queries/elemen";
import {
  raporDraftSchema,
  raporFinalSchema,
  type RaporDraftInput,
} from "@/lib/validation";
import { FormState, gagal, sukses, zodErrors } from "./util";

/** Pastikan semua kode elemen dikenal (standar atau kustom terdaftar). */
async function cekElemenSah(
  items: RaporDraftInput["items"]
): Promise<FormState | null> {
  if (items.length === 0) return null;
  const sah = await getKodeElemenSah();
  const asing = items.find((it) => !sah.has(it.elemen));
  if (asing) {
    return gagal(
      `Elemen "${asing.elemen}" tidak dikenal. Muat ulang halaman lalu coba lagi.`
    );
  }
  return null;
}

/** Pastikan user boleh mengisi rapor siswa ini (wali kelasnya / admin). */
async function assertBoleh(
  userId: string,
  role: string,
  siswaId: string
): Promise<{ ok: true } | { ok: false; state: FormState }> {
  const [row] = await db
    .select({ waliKelasId: kelas.waliKelasId })
    .from(siswa)
    .innerJoin(kelas, eq(kelas.id, siswa.kelasId))
    .where(eq(siswa.id, siswaId))
    .limit(1);

  if (!row) return { ok: false, state: gagal("Siswa tidak ditemukan.") };
  if (role !== "admin" && row.waliKelasId !== userId) {
    return {
      ok: false,
      state: gagal("Anda bukan wali kelas siswa ini."),
    };
  }
  return { ok: true };
}

/** Sisipkan/replace item elemen (dedupe per elemen). */
async function tulisEntri(
  data: RaporDraftInput,
  userId: string,
  final: boolean
) {
  const now = new Date();

  const [existing] = await db
    .select({ id: raporJiwa.id })
    .from(raporJiwa)
    .where(
      and(
        eq(raporJiwa.siswaId, data.siswaId),
        eq(raporJiwa.bulan, data.bulan),
        eq(raporJiwa.tahun, data.tahun)
      )
    )
    .limit(1);

  let raporId: string;
  if (existing) {
    raporId = existing.id;
    await db
      .update(raporJiwa)
      .set({
        momenSpesifik: data.momenSpesifik,
        status: final ? "final" : "draft",
        finalizedAt: final ? now : null,
        ditulisOleh: userId,
        updatedAt: now,
      })
      .where(eq(raporJiwa.id, raporId));
    await db
      .delete(raporJiwaItem)
      .where(eq(raporJiwaItem.raporJiwaId, raporId));
  } else {
    const [ins] = await db
      .insert(raporJiwa)
      .values({
        siswaId: data.siswaId,
        bulan: data.bulan,
        tahun: data.tahun,
        momenSpesifik: data.momenSpesifik,
        status: final ? "final" : "draft",
        finalizedAt: final ? now : null,
        ditulisOleh: userId,
        createdAt: now,
        updatedAt: now,
      })
      .returning({ id: raporJiwa.id });
    raporId = ins.id;
  }

  const seen = new Set<string>();
  const rows = data.items
    .filter((it) => {
      if (seen.has(it.elemen)) return false;
      seen.add(it.elemen);
      return true;
    })
    .map((it, i) => ({
      raporJiwaId: raporId,
      elemen: it.elemen,
      teksPositif: it.teksPositif,
      teksDukungan: it.teksDukungan.trim() ? it.teksDukungan : null,
      urutan: i,
    }));

  if (rows.length) {
    await db.insert(raporJiwaItem).values(rows);
  }
}

export async function simpanDraft(
  input: RaporDraftInput
): Promise<FormState> {
  const user = await requireUser();

  const parsed = raporDraftSchema.safeParse(input);
  if (!parsed.success) {
    return gagal("Data tidak valid.", zodErrors(parsed.error));
  }

  const izin = await assertBoleh(user.id, user.role, parsed.data.siswaId);
  if (!izin.ok) return izin.state;

  const elemenErr = await cekElemenSah(parsed.data.items);
  if (elemenErr) return elemenErr;

  // Entri yang sudah final tidak diubah lewat simpan draft.
  const [cur] = await db
    .select({ status: raporJiwa.status })
    .from(raporJiwa)
    .where(
      and(
        eq(raporJiwa.siswaId, parsed.data.siswaId),
        eq(raporJiwa.bulan, parsed.data.bulan),
        eq(raporJiwa.tahun, parsed.data.tahun)
      )
    )
    .limit(1);
  if (cur?.status === "final") {
    return gagal("Entri sudah final. Kembalikan ke draft dulu untuk mengubah.");
  }

  await tulisEntri(parsed.data, user.id, false);
  revalidatePath("/pengisian");
  revalidatePath("/dashboard");
  return sukses("Draf tersimpan.");
}

export async function tandaiFinal(
  input: RaporDraftInput
): Promise<FormState> {
  const user = await requireUser();

  const parsed = raporFinalSchema.safeParse(input);
  if (!parsed.success) {
    return gagal(
      "Belum bisa difinalkan — periksa catatan yang wajib diisi.",
      zodErrors(parsed.error)
    );
  }

  const izin = await assertBoleh(user.id, user.role, parsed.data.siswaId);
  if (!izin.ok) return izin.state;

  const elemenErr = await cekElemenSah(parsed.data.items);
  if (elemenErr) return elemenErr;

  await tulisEntri(parsed.data, user.id, true);
  revalidatePath("/pengisian");
  revalidatePath("/dashboard");
  revalidatePath("/cetak");
  return sukses("Rapor ditandai final. Siap dicetak.");
}

export async function tandaiDicetak(
  siswaIds: string[],
  bulan: number,
  tahun: number
): Promise<FormState> {
  const user = await requireUser();
  if (!siswaIds.length) return sukses();

  // Cukup verifikasi wewenang lewat siswa pertama (satu kelas satu wali).
  const izin = await assertBoleh(user.id, user.role, siswaIds[0]);
  if (!izin.ok) return izin.state;

  const now = new Date();
  for (const id of siswaIds) {
    await db
      .update(raporJiwa)
      .set({ printedAt: now })
      .where(
        and(
          eq(raporJiwa.siswaId, id),
          eq(raporJiwa.bulan, bulan),
          eq(raporJiwa.tahun, tahun),
          eq(raporJiwa.status, "final")
        )
      );
  }
  revalidatePath("/cetak");
  return sukses();
}

export async function kembalikanDraft(
  siswaId: string,
  bulan: number,
  tahun: number
): Promise<FormState> {
  const user = await requireUser();

  const izin = await assertBoleh(user.id, user.role, siswaId);
  if (!izin.ok) return izin.state;

  await db
    .update(raporJiwa)
    .set({ status: "draft", finalizedAt: null, updatedAt: new Date() })
    .where(
      and(
        eq(raporJiwa.siswaId, siswaId),
        eq(raporJiwa.bulan, bulan),
        eq(raporJiwa.tahun, tahun)
      )
    );

  revalidatePath("/pengisian");
  revalidatePath("/dashboard");
  revalidatePath("/cetak");
  return sukses("Entri dikembalikan ke draf. Silakan ubah bila perlu.");
}
