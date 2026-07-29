"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { raporJiwa, raporJiwaItem, siswa, kelas } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth-helpers";
import { getKodeElemenSah } from "@/lib/db/queries/elemen";
import { MAX_ELEMEN } from "@/lib/domain";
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

// ---------------- Import isian dari Excel/CSV ----------------
/**
 * Impor isian Rapor Jiwa satu kelas untuk satu periode dari berkas Excel.
 *
 * CATATAN PRINSIP (PRD 1.3 & 10): ini hanya kanal masukan lain untuk tulisan
 * asli guru — bukan bank kalimat, bukan template kalimat, dan tidak ada teks
 * yang dihasilkan sistem. Semua aturan mutu tetap berlaku sama persis dengan
 * pengisian lewat layar (min. karakter, 2–5 elemen, momen wajib untuk final).
 */
export type ImportIsianItem = {
  elemen: string;
  positif: string;
  dukungan: string;
};

export type ImportIsianRow = {
  baris: number;
  nisn: string;
  nama: string;
  momen: string;
  items: ImportIsianItem[];
};

export type ImportIsianGagal = { baris: number; nama: string; pesan: string };

export type ImportIsianResult = FormState & {
  diproses?: number;
  tersimpan?: number;
  jadiFinal?: number;
  gagal?: ImportIsianGagal[];
};

function normNama(v: string): string {
  return v.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function importIsianRapor(
  kelasId: string,
  bulan: number,
  tahun: number,
  rows: ImportIsianRow[],
  tandaiFinalBilaLengkap: boolean
): Promise<ImportIsianResult> {
  const user = await requireUser();

  if (!Number.isInteger(bulan) || bulan < 1 || bulan > 12) {
    return gagal("Bulan tidak valid.");
  }
  if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) {
    return gagal("Tahun tidak valid.");
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return gagal("Tidak ada baris untuk diimpor.");
  }
  if (rows.length > 500) {
    return gagal("Terlalu banyak baris sekaligus (maksimal 500).");
  }

  // Wewenang: admin bebas, wali kelas hanya kelas yang diampunya.
  const [k] = await db
    .select({ id: kelas.id, waliKelasId: kelas.waliKelasId })
    .from(kelas)
    .where(eq(kelas.id, kelasId))
    .limit(1);
  if (!k) return gagal("Kelas tidak ditemukan.");
  if (user.role !== "admin" && k.waliKelasId !== user.id) {
    return gagal("Anda bukan wali kelas ini.");
  }

  const daftarSiswa = await db
    .select({ id: siswa.id, nama: siswa.nama, nisn: siswa.nisn })
    .from(siswa)
    .where(and(eq(siswa.kelasId, kelasId), eq(siswa.aktif, true)));
  if (daftarSiswa.length === 0) {
    return gagal("Kelas ini belum memiliki siswa aktif.");
  }

  const byNisn = new Map<string, string>();
  const byNama = new Map<string, string[]>();
  for (const s of daftarSiswa) {
    if (s.nisn?.trim()) byNisn.set(s.nisn.trim(), s.id);
    const key = normNama(s.nama);
    byNama.set(key, [...(byNama.get(key) ?? []), s.id]);
  }

  const kodeSah = await getKodeElemenSah();

  const existing = await db
    .select({
      id: raporJiwa.id,
      siswaId: raporJiwa.siswaId,
      status: raporJiwa.status,
    })
    .from(raporJiwa)
    .where(
      and(
        inArray(
          raporJiwa.siswaId,
          daftarSiswa.map((s) => s.id)
        ),
        eq(raporJiwa.bulan, bulan),
        eq(raporJiwa.tahun, tahun)
      )
    );
  const existingBySiswa = new Map(existing.map((e) => [e.siswaId, e]));

  type Siap = {
    siswaId: string;
    momen: string;
    items: ImportIsianItem[];
    final: boolean;
  };
  const siap: Siap[] = [];
  const gagalList: ImportIsianGagal[] = [];
  const sudahDipakai = new Set<string>();

  for (const raw of rows) {
    const baris = raw.baris;
    const labelBaris = String(raw.nama ?? "").trim() || "(tanpa nama)";

    const momen = String(raw.momen ?? "").trim();
    const items = (Array.isArray(raw.items) ? raw.items : [])
      .map((it) => ({
        elemen: String(it.elemen ?? "").trim(),
        positif: String(it.positif ?? "").trim(),
        dukungan: String(it.dukungan ?? "").trim(),
      }))
      .filter((it) => it.elemen && (it.positif || it.dukungan));

    // Baris kosong = siswa tidak diisi bulan ini; lewati tanpa dianggap error.
    if (!momen && items.length === 0) continue;

    // Cocokkan siswa: NISN dulu (paling andal), lalu nama persis.
    const nisn = String(raw.nisn ?? "").trim();
    let siswaId = nisn ? byNisn.get(nisn) : undefined;
    if (!siswaId) {
      const kandidat = byNama.get(normNama(String(raw.nama ?? "")));
      if (kandidat && kandidat.length > 1) {
        gagalList.push({
          baris,
          nama: labelBaris,
          pesan: "Nama ganda di kelas ini — isi kolom NISN agar tidak keliru.",
        });
        continue;
      }
      siswaId = kandidat?.[0];
    }
    if (!siswaId) {
      gagalList.push({
        baris,
        nama: labelBaris,
        pesan: nisn
          ? `Siswa dengan NISN "${nisn}" tidak ada di kelas ini.`
          : "Siswa tidak ditemukan di kelas ini.",
      });
      continue;
    }
    if (sudahDipakai.has(siswaId)) {
      gagalList.push({
        baris,
        nama: labelBaris,
        pesan: "Siswa ini muncul lebih dari sekali di berkas.",
      });
      continue;
    }

    const sekarang = existingBySiswa.get(siswaId);
    if (sekarang?.status === "final") {
      gagalList.push({
        baris,
        nama: labelBaris,
        pesan: "Entri sudah final — kembalikan ke draf dulu bila ingin diubah.",
      });
      continue;
    }

    // Dedupe elemen; tolak kode elemen yang tidak dikenal.
    const seen = new Set<string>();
    const bersih: ImportIsianItem[] = [];
    let elemenAsing = "";
    for (const it of items) {
      if (!kodeSah.has(it.elemen)) {
        elemenAsing = it.elemen;
        break;
      }
      if (seen.has(it.elemen)) continue;
      seen.add(it.elemen);
      bersih.push(it);
    }
    if (elemenAsing) {
      gagalList.push({
        baris,
        nama: labelBaris,
        pesan: `Elemen "${elemenAsing}" tidak dikenal. Muat ulang templat lalu coba lagi.`,
      });
      continue;
    }
    if (bersih.length > MAX_ELEMEN) {
      gagalList.push({
        baris,
        nama: labelBaris,
        pesan: `Maksimal ${MAX_ELEMEN} elemen per siswa; berkas ini mengisi ${bersih.length}.`,
      });
      continue;
    }

    // Simpan sebagai draf; naik ke final hanya bila diminta DAN lolos
    // validasi final yang sama persis dengan pengisian lewat layar.
    let final = false;
    if (tandaiFinalBilaLengkap) {
      final = raporFinalSchema.safeParse({
        siswaId,
        bulan,
        tahun,
        momenSpesifik: momen,
        items: bersih.map((it) => ({
          elemen: it.elemen,
          teksPositif: it.positif,
          teksDukungan: it.dukungan,
        })),
      }).success;
    }

    sudahDipakai.add(siswaId);
    siap.push({ siswaId, momen, items: bersih, final });
  }

  if (siap.length === 0) {
    return {
      ok: false,
      message:
        gagalList.length > 0
          ? "Tidak ada baris yang bisa disimpan."
          : "Berkas tidak berisi isian apa pun.",
      diproses: rows.length,
      tersimpan: 0,
      jadiFinal: 0,
      gagal: gagalList,
    };
  }

  const now = new Date();
  const perluUpdate = siap.filter((s) => existingBySiswa.has(s.siswaId));
  const perluInsert = siap.filter((s) => !existingBySiswa.has(s.siswaId));

  // 1. Perbarui entri yang sudah ada (nilainya beda per baris).
  for (const s of perluUpdate) {
    await db
      .update(raporJiwa)
      .set({
        momenSpesifik: s.momen,
        status: s.final ? "final" : "draft",
        finalizedAt: s.final ? now : null,
        ditulisOleh: user.id,
        updatedAt: now,
      })
      .where(eq(raporJiwa.id, existingBySiswa.get(s.siswaId)!.id));
  }

  // 2. Bersihkan item lama entri tersebut sekaligus.
  const idUpdate = perluUpdate.map((s) => existingBySiswa.get(s.siswaId)!.id);
  if (idUpdate.length > 0) {
    await db
      .delete(raporJiwaItem)
      .where(inArray(raporJiwaItem.raporJiwaId, idUpdate));
  }

  // 3. Sisipkan entri baru sekaligus.
  const raporIdBySiswa = new Map<string, string>();
  for (const s of perluUpdate) {
    raporIdBySiswa.set(s.siswaId, existingBySiswa.get(s.siswaId)!.id);
  }
  if (perluInsert.length > 0) {
    const baru = await db
      .insert(raporJiwa)
      .values(
        perluInsert.map((s) => ({
          siswaId: s.siswaId,
          bulan,
          tahun,
          momenSpesifik: s.momen,
          status: s.final ? "final" : "draft",
          finalizedAt: s.final ? now : null,
          ditulisOleh: user.id,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .returning({ id: raporJiwa.id, siswaId: raporJiwa.siswaId });
    for (const b of baru) raporIdBySiswa.set(b.siswaId, b.id);
  }

  // 4. Sisipkan seluruh item sekaligus (bertahap agar aman untuk data besar).
  const itemRows = siap.flatMap((s) =>
    s.items.map((it, i) => ({
      raporJiwaId: raporIdBySiswa.get(s.siswaId)!,
      elemen: it.elemen,
      teksPositif: it.positif,
      teksDukungan: it.dukungan || null,
      urutan: i,
    }))
  );
  const CHUNK = 200;
  for (let i = 0; i < itemRows.length; i += CHUNK) {
    await db.insert(raporJiwaItem).values(itemRows.slice(i, i + CHUNK));
  }

  revalidatePath("/pengisian");
  revalidatePath("/dashboard");
  revalidatePath("/cetak");

  const jadiFinal = siap.filter((s) => s.final).length;
  const pesanFinal = jadiFinal > 0 ? `, ${jadiFinal} langsung final` : "";
  return {
    ok: gagalList.length === 0,
    message:
      gagalList.length === 0
        ? `${siap.length} isian tersimpan${pesanFinal}.`
        : `${siap.length} isian tersimpan${pesanFinal}, ${gagalList.length} baris dilewati.`,
    diproses: rows.length,
    tersimpan: siap.length,
    jadiFinal,
    gagal: gagalList,
  };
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
