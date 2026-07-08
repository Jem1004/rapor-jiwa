"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { pengaturanSekolah, tahunAjaran } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";
import { pengaturanSchema, tahunAjaranSchema } from "@/lib/validation";
import { FormState, gagal, sukses, zodErrors } from "./util";

function bersih(v: FormDataEntryValue | null): string {
  return String(v ?? "").trim();
}

export async function simpanPengaturan(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = pengaturanSchema.safeParse({
    namaSekolah: bersih(formData.get("namaSekolah")),
    alamat: bersih(formData.get("alamat")),
    namaKepsek: bersih(formData.get("namaKepsek")),
    nipKepsek: bersih(formData.get("nipKepsek")),
    kota: bersih(formData.get("kota")),
    logoUrl: bersih(formData.get("logoUrl")),
  });

  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const d = parsed.data;
  const nilai = {
    namaSekolah: d.namaSekolah,
    alamat: d.alamat || null,
    namaKepsek: d.namaKepsek || null,
    nipKepsek: d.nipKepsek || null,
    kota: d.kota || null,
    logoUrl: d.logoUrl || null,
  };

  await db
    .insert(pengaturanSekolah)
    .values({ id: 1, ...nilai })
    .onConflictDoUpdate({ target: pengaturanSekolah.id, set: nilai });

  revalidatePath("/admin/pengaturan");
  revalidatePath("/", "layout");
  return sukses("Pengaturan sekolah tersimpan.");
}

export async function buatTahunAjaran(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = tahunAjaranSchema.safeParse({ nama: bersih(formData.get("nama")) });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const semua = await db.select().from(tahunAjaran);
  const sudahAda = semua.some((t) => t.nama === parsed.data.nama);
  if (sudahAda) {
    return gagal("Tahun ajaran itu sudah ada.", { nama: "Sudah terdaftar." });
  }

  // Tahun ajaran pertama otomatis aktif.
  const aktif = semua.length === 0;
  await db.insert(tahunAjaran).values({ nama: parsed.data.nama, aktif });

  revalidatePath("/admin/pengaturan");
  revalidatePath("/admin/kelas");
  return sukses(`Tahun ajaran ${parsed.data.nama} dibuat.`);
}

export async function aktifkanTahunAjaran(id: string): Promise<FormState> {
  await requireAdmin();

  const [target] = await db
    .select()
    .from(tahunAjaran)
    .where(eq(tahunAjaran.id, id))
    .limit(1);
  if (!target) return gagal("Tahun ajaran tidak ditemukan.");

  await db.update(tahunAjaran).set({ aktif: false });
  await db.update(tahunAjaran).set({ aktif: true }).where(eq(tahunAjaran.id, id));

  revalidatePath("/admin/pengaturan");
  revalidatePath("/admin/kelas");
  revalidatePath("/admin/siswa");
  return sukses(`Tahun ajaran ${target.nama} diaktifkan.`);
}
