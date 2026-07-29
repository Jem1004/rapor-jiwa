"use server";

import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { elemenKustom } from "@/lib/db/schema";
import { requireUser, requireAdmin } from "@/lib/auth-helpers";
import { elemenKustomSchema } from "@/lib/validation";
import {
  PEMANDU_DEFAULT_DUKUNGAN,
  PEMANDU_DEFAULT_POSITIF,
  type ElemenInfo,
} from "@/lib/domain";
import { FormState, gagal, sukses, zodErrors } from "./util";

/** Buat slug kode unik dari label: k_<slug>_<acak>. */
function buatKode(label: string): string {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40);
  const acak = Math.random().toString(36).slice(2, 6);
  return `k_${slug || "elemen"}_${acak}`;
}

export type BuatElemenResult = FormState & { elemen?: ElemenInfo };

/**
 * Buat elemen kustom. Admin & wali kelas sama-sama boleh.
 * Buatan admin berlaku global; buatan wali hanya tampil untuk dirinya.
 */
export async function buatElemenKustom(
  input: unknown
): Promise<BuatElemenResult> {
  const user = await requireUser();
  if (user.role !== "admin" && user.role !== "wali_kelas") {
    return gagal("Anda tidak berhak membuat elemen.");
  }

  const parsed = elemenKustomSchema.safeParse(input);
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }
  const d = parsed.data;

  // Cegah label kembar (dengan elemen standar maupun kustom yang ada).
  const labelLower = d.label.toLowerCase();
  const standarLabels = ["sikap & karakter", "relasi sosial", "partisipasi & kontribusi", "minat, bakat & potensi", "semangat & kehadiran emosional"];
  if (standarLabels.includes(labelLower)) {
    return gagal("Elemen dengan nama itu sudah ada sebagai elemen standar.", {
      label: "Sudah ada di elemen standar.",
    });
  }
  const [kembar] = await db
    .select({ id: elemenKustom.id })
    .from(elemenKustom)
    .where(sql`lower(${elemenKustom.label}) = ${labelLower}`)
    .limit(1);
  if (kembar) {
    return gagal("Elemen dengan nama itu sudah ada.", {
      label: "Nama sudah dipakai.",
    });
  }

  // Kode unik dijamin lewat constraint; coba ulang sekali bila tabrakan.
  let baris;
  for (let percobaan = 0; percobaan < 2 && !baris; percobaan++) {
    try {
      [baris] = await db
        .insert(elemenKustom)
        .values({
          kode: buatKode(d.label),
          label: d.label,
          deskripsi: d.deskripsi || null,
          pemanduPositif: d.pemanduPositif || null,
          pemanduDukungan: d.pemanduDukungan || null,
          dibuatOleh: user.id,
        })
        .returning();
    } catch (e) {
      if (percobaan === 1) throw e;
    }
  }
  if (!baris) return gagal("Gagal membuat elemen. Coba lagi.");

  revalidatePath("/pengisian");
  revalidatePath("/admin/pengaturan");

  return {
    ok: true,
    message: `Elemen "${d.label}" dibuat.`,
    elemen: {
      kode: baris.kode,
      label: baris.label,
      deskripsi: baris.deskripsi ?? "",
      pemanduPositif: baris.pemanduPositif || PEMANDU_DEFAULT_POSITIF,
      pemanduDukungan: baris.pemanduDukungan || PEMANDU_DEFAULT_DUKUNGAN,
      kustom: true,
    },
  };
}

/** Ubah definisi elemen kustom (admin, atau pembuatnya sendiri). */
export async function ubahElemenKustom(
  id: string,
  input: unknown
): Promise<FormState> {
  const user = await requireUser();

  const [ada] = await db
    .select()
    .from(elemenKustom)
    .where(eq(elemenKustom.id, id))
    .limit(1);
  if (!ada) return gagal("Elemen tidak ditemukan.");
  if (user.role !== "admin" && ada.dibuatOleh !== user.id) {
    return gagal("Anda tidak berhak mengubah elemen ini.");
  }

  const parsed = elemenKustomSchema.safeParse(input);
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }
  const d = parsed.data;

  await db
    .update(elemenKustom)
    .set({
      label: d.label,
      deskripsi: d.deskripsi || null,
      pemanduPositif: d.pemanduPositif || null,
      pemanduDukungan: d.pemanduDukungan || null,
    })
    .where(eq(elemenKustom.id, id));

  revalidatePath("/pengisian");
  revalidatePath("/admin/pengaturan");
  return sukses("Elemen diperbarui.");
}

/**
 * Hapus permanen elemen kustom (admin, atau pembuatnya sendiri).
 *
 * Catatan: rapor_jiwa_item.elemen hanya berupa kode teks (bukan foreign key),
 * jadi entri lama yang sudah ditulis TIDAK ikut terhapus dan tidak akan error —
 * tapi label/deskripsi elemen itu tidak lagi bisa ditampilkan di rapor/riwayat
 * lama (jatuh ke kode mentah). Gunakan nonaktifkan bila ingin riwayat lama
 * tetap tampil rapi dengan nama elemennya.
 */
export async function hapusElemenKustom(id: string): Promise<FormState> {
  const user = await requireUser();

  const [ada] = await db
    .select()
    .from(elemenKustom)
    .where(eq(elemenKustom.id, id))
    .limit(1);
  if (!ada) return gagal("Elemen tidak ditemukan.");
  if (user.role !== "admin" && ada.dibuatOleh !== user.id) {
    return gagal("Anda tidak berhak menghapus elemen ini.");
  }

  await db.delete(elemenKustom).where(eq(elemenKustom.id, id));

  revalidatePath("/pengisian");
  revalidatePath("/admin/pengaturan");
  return sukses(`Elemen "${ada.label}" dihapus.`);
}

/**
 * Aktif/nonaktifkan elemen kustom (khusus admin).
 * Nonaktif = tidak bisa dipilih lagi, tapi riwayat entri lama tetap terbaca.
 */
export async function setAktifElemenKustom(
  id: string,
  aktif: boolean
): Promise<FormState> {
  await requireAdmin();

  await db
    .update(elemenKustom)
    .set({ aktif })
    .where(eq(elemenKustom.id, id));

  revalidatePath("/pengisian");
  revalidatePath("/admin/pengaturan");
  return sukses(aktif ? "Elemen diaktifkan kembali." : "Elemen dinonaktifkan.");
}
