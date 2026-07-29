"use server";

import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";

import { db } from "@/lib/db";
import { kelas, siswa } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { siswaSchema, siswaImportRowSchema } from "@/lib/validation";
import { BulkResult, FormState, gagal, sukses, zodErrors } from "./util";

function normJk(v: string): "L" | "P" | null {
  return v === "L" || v === "P" ? v : null;
}

export async function buatSiswa(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = siswaSchema.safeParse({
    kelasId: String(formData.get("kelasId") ?? ""),
    nama: String(formData.get("nama") ?? "").trim(),
    nisn: String(formData.get("nisn") ?? "").trim(),
    jenisKelamin: String(formData.get("jenisKelamin") ?? ""),
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  await db.insert(siswa).values({
    kelasId: parsed.data.kelasId,
    nama: parsed.data.nama,
    nisn: parsed.data.nisn || null,
    jenisKelamin: normJk(parsed.data.jenisKelamin || ""),
  });

  revalidatePath("/admin/siswa");
  revalidatePath("/admin/kelas");
  return sukses(`Siswa "${parsed.data.nama}" ditambahkan.`);
}

export async function ubahSiswa(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return gagal("Siswa tidak ditemukan.");

  const parsed = siswaSchema.safeParse({
    kelasId: String(formData.get("kelasId") ?? ""),
    nama: String(formData.get("nama") ?? "").trim(),
    nisn: String(formData.get("nisn") ?? "").trim(),
    jenisKelamin: String(formData.get("jenisKelamin") ?? ""),
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const aktif =
    formData.get("aktif") === "true" || formData.get("aktif") === "on";

  await db
    .update(siswa)
    .set({
      kelasId: parsed.data.kelasId,
      nama: parsed.data.nama,
      nisn: parsed.data.nisn || null,
      jenisKelamin: normJk(parsed.data.jenisKelamin || ""),
      aktif,
    })
    .where(eq(siswa.id, id));

  revalidatePath("/admin/siswa");
  return sukses("Data siswa diperbarui.");
}

export async function hapusSiswa(id: string): Promise<FormState> {
  await requireAdmin();

  // Menghapus siswa juga menghapus seluruh riwayat Rapor Jiwa-nya
  // (rapor_jiwa & rapor_jiwa_item ikut terhapus lewat ON DELETE CASCADE).
  await db.delete(siswa).where(eq(siswa.id, id));
  revalidatePath("/admin/siswa");
  revalidatePath("/admin/kelas");
  return sukses("Siswa dan seluruh riwayat Rapor Jiwa-nya dihapus.");
}

// ---------------- Aksi massal ----------------
export async function hapusSiswaBanyak(ids: string[]): Promise<BulkResult> {
  await requireAdmin();

  if (!Array.isArray(ids) || ids.length === 0) {
    return gagal("Tidak ada siswa yang dipilih.");
  }

  const rows = await db
    .select({ id: siswa.id, nama: siswa.nama })
    .from(siswa)
    .where(inArray(siswa.id, ids));

  // Menghapus siswa juga menghapus seluruh riwayat Rapor Jiwa-nya
  // (rapor_jiwa & rapor_jiwa_item ikut terhapus lewat ON DELETE CASCADE).
  await db.delete(siswa).where(inArray(siswa.id, ids));
  revalidatePath("/admin/siswa");
  revalidatePath("/admin/kelas");

  return {
    ok: true,
    message: `${rows.length} siswa dan seluruh riwayat Rapor Jiwa-nya dihapus.`,
    diproses: ids.length,
    berhasil: rows.length,
    gagal: [],
  };
}

export async function ubahAktifSiswaBanyak(
  ids: string[],
  aktif: boolean
): Promise<FormState> {
  await requireAdmin();

  if (!Array.isArray(ids) || ids.length === 0) {
    return gagal("Tidak ada siswa yang dipilih.");
  }

  await db.update(siswa).set({ aktif }).where(inArray(siswa.id, ids));

  revalidatePath("/admin/siswa");
  revalidatePath("/admin/kelas");
  return sukses(
    `${ids.length} siswa ${aktif ? "diaktifkan" : "dinonaktifkan"}.`
  );
}

// ---------------- Import CSV/Excel ----------------
export type ImportRowInput = {
  nama?: string;
  nisn?: string;
  jenisKelamin?: string;
  kelas?: string;
};

export type ImportGagal = { baris: number; nama: string; pesan: string };

export type ImportResult = FormState & {
  diproses?: number;
  ditambahkan?: number;
  gagal?: ImportGagal[];
};

export async function importSiswa(
  rows: ImportRowInput[]
): Promise<ImportResult> {
  await requireAdmin();

  const tahun = await getTahunAktif();
  if (!tahun) {
    return gagal("Belum ada tahun ajaran aktif. Buat dulu di Pengaturan.");
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    return gagal("Tidak ada baris untuk diimpor.");
  }

  const daftarKelas = await db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(eq(kelas.tahunAjaranId, tahun.id));
  const kelasMap = new Map(
    daftarKelas.map((k) => [k.nama.trim().toLowerCase(), k.id])
  );

  const valid: {
    kelasId: string;
    nama: string;
    nisn: string | null;
    jenisKelamin: "L" | "P" | null;
  }[] = [];
  const gagalList: ImportGagal[] = [];

  rows.forEach((raw, idx) => {
    const baris = idx + 1;
    const parsed = siswaImportRowSchema.safeParse({
      nama: raw.nama ?? "",
      nisn: raw.nisn ?? "",
      jenisKelamin: raw.jenisKelamin ?? "",
      kelas: raw.kelas ?? "",
    });
    if (!parsed.success) {
      gagalList.push({
        baris,
        nama: String(raw.nama ?? "").trim() || "(tanpa nama)",
        pesan: parsed.error.issues[0]?.message ?? "Data tidak valid.",
      });
      return;
    }

    const kelasId = kelasMap.get(parsed.data.kelas.trim().toLowerCase());
    if (!kelasId) {
      gagalList.push({
        baris,
        nama: parsed.data.nama,
        pesan: `Kelas "${parsed.data.kelas}" tidak ditemukan di tahun ajaran aktif.`,
      });
      return;
    }

    valid.push({
      kelasId,
      nama: parsed.data.nama,
      nisn: parsed.data.nisn || null,
      jenisKelamin: normJk(parsed.data.jenisKelamin || ""),
    });
  });

  if (valid.length > 0) {
    // Sisipkan bertahap agar aman untuk data besar (100+ baris).
    const CHUNK = 200;
    for (let i = 0; i < valid.length; i += CHUNK) {
      await db.insert(siswa).values(valid.slice(i, i + CHUNK));
    }
    revalidatePath("/admin/siswa");
    revalidatePath("/admin/kelas");
  }

  return {
    ok: gagalList.length === 0,
    message:
      gagalList.length === 0
        ? `${valid.length} siswa berhasil diimpor.`
        : `${valid.length} siswa diimpor, ${gagalList.length} baris dilewati.`,
    diproses: rows.length,
    ditambahkan: valid.length,
    gagal: gagalList,
  };
}
