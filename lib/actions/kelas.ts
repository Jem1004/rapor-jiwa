"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { kelas, siswa } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { kelasSchema } from "@/lib/validation";
import {
  BulkGagal,
  BulkResult,
  FormState,
  gagal,
  sukses,
  zodErrors,
} from "./util";

export async function buatKelas(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const tahun = await getTahunAktif();
  if (!tahun) {
    return gagal("Belum ada tahun ajaran aktif. Buat dulu di Pengaturan.");
  }

  const parsed = kelasSchema.safeParse({
    nama: String(formData.get("nama") ?? "").trim(),
    waliKelasId: String(formData.get("waliKelasId") ?? ""),
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const [ada] = await db
    .select({ id: kelas.id })
    .from(kelas)
    .where(
      and(eq(kelas.tahunAjaranId, tahun.id), eq(kelas.nama, parsed.data.nama))
    )
    .limit(1);
  if (ada) {
    return gagal("Kelas dengan nama itu sudah ada di tahun ajaran ini.", {
      nama: "Nama kelas sudah dipakai.",
    });
  }

  await db.insert(kelas).values({
    tahunAjaranId: tahun.id,
    nama: parsed.data.nama,
    waliKelasId: parsed.data.waliKelasId || null,
  });

  revalidatePath("/admin/kelas");
  revalidatePath("/admin/guru");
  return sukses(`Kelas ${parsed.data.nama} dibuat.`);
}

export async function ubahKelas(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const parsed = kelasSchema.safeParse({
    nama: String(formData.get("nama") ?? "").trim(),
    waliKelasId: String(formData.get("waliKelasId") ?? ""),
  });
  if (!id) return gagal("Kelas tidak ditemukan.");
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  await db
    .update(kelas)
    .set({
      nama: parsed.data.nama,
      waliKelasId: parsed.data.waliKelasId || null,
    })
    .where(eq(kelas.id, id));

  revalidatePath("/admin/kelas");
  revalidatePath("/admin/guru");
  return sukses("Kelas diperbarui.");
}

export async function hapusKelas(id: string): Promise<FormState> {
  await requireAdmin();

  const [adaSiswa] = await db
    .select({ id: siswa.id })
    .from(siswa)
    .where(eq(siswa.kelasId, id))
    .limit(1);
  if (adaSiswa) {
    return gagal(
      "Kelas masih memiliki siswa. Pindahkan atau hapus siswa dulu."
    );
  }

  await db.delete(kelas).where(eq(kelas.id, id));
  revalidatePath("/admin/kelas");
  return sukses("Kelas dihapus.");
}

// ---------------- Aksi massal ----------------
export async function hapusKelasBanyak(ids: string[]): Promise<BulkResult> {
  await requireAdmin();

  if (!Array.isArray(ids) || ids.length === 0) {
    return gagal("Tidak ada kelas yang dipilih.");
  }

  const rows = await db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(inArray(kelas.id, ids));

  const siswaRows = await db
    .select({ kelasId: siswa.kelasId })
    .from(siswa)
    .where(inArray(siswa.kelasId, ids));
  const punyaSiswa = new Set(siswaRows.map((r) => r.kelasId));

  const bisaHapus = rows.filter((r) => !punyaSiswa.has(r.id));
  const gagalList: BulkGagal[] = rows
    .filter((r) => punyaSiswa.has(r.id))
    .map((r) => ({ id: r.id, nama: r.nama, pesan: "Masih memiliki siswa." }));

  if (bisaHapus.length > 0) {
    await db.delete(kelas).where(
      inArray(
        kelas.id,
        bisaHapus.map((r) => r.id)
      )
    );
    revalidatePath("/admin/kelas");
    revalidatePath("/admin/guru");
  }

  return {
    ok: gagalList.length === 0,
    message:
      gagalList.length === 0
        ? `${bisaHapus.length} kelas dihapus.`
        : `${bisaHapus.length} kelas dihapus, ${gagalList.length} dilewati (masih ada siswa).`,
    diproses: ids.length,
    berhasil: bisaHapus.length,
    gagal: gagalList,
  };
}
