import { z } from "zod";
import {
  MIN_ELEMEN,
  MAX_ELEMEN,
  MIN_MOMEN,
  MIN_TEKS_POSITIF,
} from "@/lib/domain";

const teksTrim = (v: unknown) => (typeof v === "string" ? v.trim() : v);

// ---------------- Pengaturan sekolah ----------------
export const pengaturanSchema = z.object({
  namaSekolah: z.string().trim().min(1, "Nama sekolah wajib diisi.").max(160),
  alamat: z.string().trim().max(300).optional().or(z.literal("")),
  namaKepsek: z.string().trim().max(160).optional().or(z.literal("")),
  nipKepsek: z.string().trim().max(40).optional().or(z.literal("")),
  kota: z.string().trim().max(80).optional().or(z.literal("")),
  // Logo: data URL hasil upload (dikompres di browser) atau URL http(s)
  // lama (kompatibilitas data yang sudah tersimpan).
  logoUrl: z
    .string()
    .trim()
    .max(400_000, "Logo terlalu besar. Gunakan gambar yang lebih sederhana.")
    .refine(
      (v) =>
        v === "" ||
        /^https?:\/\/\S+$/.test(v) ||
        /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(v),
      "Format logo tidak valid."
    )
    .optional()
    .or(z.literal("")),
});
export type PengaturanInput = z.infer<typeof pengaturanSchema>;

// ---------------- Tahun ajaran ----------------
export const tahunAjaranSchema = z.object({
  nama: z
    .string()
    .trim()
    .regex(/^\d{4}\/\d{4}$/, "Format harus seperti 2026/2027."),
});

// ---------------- Kelas ----------------
export const kelasSchema = z.object({
  nama: z.string().trim().min(1, "Nama kelas wajib diisi.").max(80),
  waliKelasId: z.string().uuid().optional().or(z.literal("")),
});

// ---------------- Guru (wali kelas) ----------------
export const guruBuatSchema = z.object({
  nama: z.string().trim().min(1, "Nama guru wajib diisi.").max(160),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Nama pengguna minimal 3 karakter.")
    .max(40)
    .regex(
      /^[a-z0-9._-]+$/,
      "Hanya huruf kecil, angka, titik, garis bawah, atau strip."
    ),
  password: z.string().min(6, "Kata sandi minimal 6 karakter.").max(72),
});

export const guruUbahSchema = z.object({
  id: z.string().uuid(),
  nama: z.string().trim().min(1, "Nama guru wajib diisi.").max(160),
  aktif: z.boolean().optional(),
});

export const resetPasswordSchema = z.object({
  id: z.string().uuid(),
  password: z.string().min(6, "Kata sandi minimal 6 karakter.").max(72),
});

// ---------------- Siswa ----------------
const jenisKelaminSchema = z
  .enum(["L", "P"])
  .optional()
  .or(z.literal(""));

export const siswaSchema = z.object({
  kelasId: z.string().uuid("Kelas wajib dipilih."),
  nama: z.string().trim().min(1, "Nama siswa wajib diisi.").max(160),
  nisn: z.string().trim().max(20).optional().or(z.literal("")),
  jenisKelamin: jenisKelaminSchema,
});

/** Baris hasil parse import (sebelum divalidasi ketat). */
export const siswaImportRowSchema = z.object({
  nama: z.string().trim().min(1, "Nama kosong."),
  nisn: z.string().trim().max(20).optional().default(""),
  jenisKelamin: z
    .string()
    .trim()
    .toUpperCase()
    .transform((v) => (v === "LAKI-LAKI" ? "L" : v === "PEREMPUAN" ? "P" : v))
    .pipe(z.enum(["L", "P"]).or(z.literal("")))
    .optional()
    .default(""),
  kelas: z.string().trim().min(1, "Nama kelas kosong."),
});
export type SiswaImportRow = z.infer<typeof siswaImportRowSchema>;

// ---------------- Elemen kustom ----------------
export const elemenKustomSchema = z.object({
  label: z
    .string()
    .trim()
    .min(3, "Nama elemen minimal 3 karakter.")
    .max(60, "Nama elemen maksimal 60 karakter."),
  deskripsi: z.string().trim().max(200).optional().or(z.literal("")),
  pemanduPositif: z.string().trim().max(200).optional().or(z.literal("")),
  pemanduDukungan: z.string().trim().max(200).optional().or(z.literal("")),
});
export type ElemenKustomInput = z.infer<typeof elemenKustomSchema>;

// ---------------- Rapor Jiwa (entri bulanan) ----------------
// Kode elemen: 5 kode standar ATAU kode elemen kustom (slug `k_...`).
// Keanggotaannya diverifikasi terhadap DB di server action (lib/actions/rapor.ts).
const elemenKodeSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9_]+$/, "Kode elemen tidak valid.");

const itemDraftSchema = z.object({
  elemen: elemenKodeSchema,
  teksPositif: z.preprocess(teksTrim, z.string().max(2000)).default(""),
  teksDukungan: z.preprocess(teksTrim, z.string().max(2000)).default(""),
});

export const raporDraftSchema = z.object({
  siswaId: z.string().uuid(),
  bulan: z.coerce.number().int().min(1).max(12),
  tahun: z.coerce.number().int().min(2000).max(2100),
  momenSpesifik: z.preprocess(teksTrim, z.string().max(4000)).default(""),
  items: z.array(itemDraftSchema).max(MAX_ELEMEN),
});
export type RaporDraftInput = z.infer<typeof raporDraftSchema>;

/**
 * Validasi ketat untuk "Tandai Final" (PRD 3.2 & 9.3).
 * - momen spesifik >= 20 karakter
 * - minimal 2 elemen terpilih
 * - setiap elemen: teks positif >= 15 karakter
 */
export const raporFinalSchema = raporDraftSchema.superRefine((data, ctx) => {
  if (data.momenSpesifik.trim().length < MIN_MOMEN) {
    ctx.addIssue({
      code: "custom",
      path: ["momenSpesifik"],
      message: `Momen spesifik wajib diisi minimal ${MIN_MOMEN} karakter.`,
    });
  }

  if (data.items.length < MIN_ELEMEN) {
    ctx.addIssue({
      code: "custom",
      path: ["items"],
      message: `Pilih minimal ${MIN_ELEMEN} elemen perhatian.`,
    });
  }

  data.items.forEach((item, i) => {
    if (item.teksPositif.trim().length < MIN_TEKS_POSITIF) {
      ctx.addIssue({
        code: "custom",
        path: ["items", i, "teksPositif"],
        message: `Hal positif minimal ${MIN_TEKS_POSITIF} karakter.`,
      });
    }
  });
});
