import { namaBulan } from "./domain";

/** Periode bulan/tahun berjalan (server-side default). */
export function periodeBerjalan(): { bulan: number; tahun: number } {
  const now = new Date();
  return { bulan: now.getMonth() + 1, tahun: now.getFullYear() };
}

/** "Juli 2026" */
export function labelPeriode(bulan: number, tahun: number): string {
  return `${namaBulan(bulan)} ${tahun}`;
}

/** "6 Juli 2026" untuk tanda tangan cetak. */
export function tanggalPanjang(d: Date = new Date()): string {
  return `${d.getDate()} ${namaBulan(d.getMonth() + 1)} ${d.getFullYear()}`;
}

/** Daftar pilihan bulan (untuk dropdown). */
export function opsiBulan(): { value: number; label: string }[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    label: namaBulan(i + 1),
  }));
}

/** Daftar tahun sekitar tahun berjalan untuk dropdown. */
export function opsiTahun(pusat = new Date().getFullYear()): number[] {
  return [pusat - 1, pusat, pusat + 1];
}

// ---------------- Semester ----------------
export type Semester = 1 | 2;

/** Tahun mulai dari nama tahun ajaran "2026/2027" → 2026. */
export function tahunMulaiAjaran(namaTA: string): number {
  const m = namaTA.match(/^(\d{4})/);
  return m ? Number(m[1]) : new Date().getFullYear();
}

/**
 * Bulan-bulan (dengan tahun kalendernya) untuk sebuah semester.
 * Ganjil (1): Juli–Desember tahun mulai. Genap (2): Januari–Juni tahun+1.
 */
export function bulanSemester(
  semester: Semester,
  tahunMulai: number
): { bulan: number; tahun: number }[] {
  if (semester === 1) {
    return [7, 8, 9, 10, 11, 12].map((b) => ({ bulan: b, tahun: tahunMulai }));
  }
  return [1, 2, 3, 4, 5, 6].map((b) => ({ bulan: b, tahun: tahunMulai + 1 }));
}

export function labelSemester(semester: Semester): string {
  return semester === 1 ? "Ganjil" : "Genap";
}

/** Semester yang sedang berjalan berdasarkan bulan kalender saat ini. */
export function semesterBerjalan(bulan = new Date().getMonth() + 1): Semester {
  return bulan >= 7 ? 1 : 2;
}
