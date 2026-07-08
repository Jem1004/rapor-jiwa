/**
 * Konsep domain inti Rapor Jiwa (PRD bagian 3).
 * Lima Elemen Perhatian + pertanyaan pemandu statis.
 *
 * CATATAN PENTING: Ini BUKAN bank kalimat. Pertanyaan pemandu hanya membantu
 * guru memulai menulis — tidak menuliskan untuknya. Tidak ada template kalimat,
 * autocomplete, saran otomatis, atau skor di mana pun.
 */

export const ELEMEN_KODE = [
  "sikap_karakter",
  "relasi_sosial",
  "partisipasi",
  "minat_bakat",
  "semangat",
] as const;

export type ElemenKode = (typeof ELEMEN_KODE)[number];

export type ElemenDef = {
  kode: ElemenKode;
  label: string;
  deskripsi: string;
  pemanduPositif: string;
  pemanduDukungan: string;
};

export const ELEMEN: Record<ElemenKode, ElemenDef> = {
  sikap_karakter: {
    kode: "sikap_karakter",
    label: "Sikap & Karakter",
    deskripsi: "Kedisiplinan, tanggung jawab, kejujuran, inisiatif",
    pemanduPositif: "Sikap baik apa yang kamu lihat darinya bulan ini?",
    pemanduDukungan: "Sikap apa yang ingin kamu bantu ia kembangkan?",
  },
  relasi_sosial: {
    kode: "relasi_sosial",
    label: "Relasi Sosial",
    deskripsi: "Interaksi dengan teman, keterbukaan, keterlibatan sosial",
    pemanduPositif:
      "Bagaimana ia berinteraksi dengan teman-temannya bulan ini?",
    pemanduDukungan: "Dukungan apa yang ia butuhkan dalam pergaulannya?",
  },
  partisipasi: {
    kode: "partisipasi",
    label: "Partisipasi & Kontribusi",
    deskripsi: "Keterlibatan di kelas, kegiatan sekolah, ekstrakurikuler",
    pemanduPositif: "Kapan ia terlihat terlibat atau berkontribusi?",
    pemanduDukungan: "Bagaimana kita bisa mendorongnya lebih terlibat?",
  },
  minat_bakat: {
    kode: "minat_bakat",
    label: "Minat, Bakat & Potensi",
    deskripsi:
      "Hal spesifik yang menonjol: seni, olahraga, rasa ingin tahu, keterampilan",
    pemanduPositif: "Potensi atau ketertarikan apa yang mulai terlihat?",
    pemanduDukungan: "Bagaimana potensi itu bisa difasilitasi?",
  },
  semangat: {
    kode: "semangat",
    label: "Semangat & Kehadiran Emosional",
    deskripsi:
      "Pola yang terlihat kasat mata: lebih ceria, lebih pendiam, dsb. (observasi, bukan diagnosa)",
    pemanduPositif: "Bagaimana semangat dan pembawaannya bulan ini?",
    pemanduDukungan: "Perhatian seperti apa yang kira-kira ia butuhkan?",
  },
};

export const ELEMEN_LIST: ElemenDef[] = ELEMEN_KODE.map((k) => ELEMEN[k]);

export function isElemenKode(v: string): v is ElemenKode {
  return (ELEMEN_KODE as readonly string[]).includes(v);
}

/**
 * Bentuk seragam elemen untuk UI/cetak — mencakup 5 elemen standar
 * dan elemen kustom buatan admin/wali kelas (tabel elemen_kustom).
 * Elemen kustom tetap berupa catatan naratif (tanpa skor) dengan
 * pertanyaan pemandu opsional buatan pembuatnya.
 */
export type ElemenInfo = {
  kode: string;
  label: string;
  deskripsi: string;
  pemanduPositif: string;
  pemanduDukungan: string;
  kustom: boolean;
};

export const ELEMEN_STANDAR_LIST: ElemenInfo[] = ELEMEN_LIST.map((e) => ({
  kode: e.kode,
  label: e.label,
  deskripsi: e.deskripsi,
  pemanduPositif: e.pemanduPositif,
  pemanduDukungan: e.pemanduDukungan,
  kustom: false,
}));

/** Pemandu bawaan untuk elemen kustom yang pemandunya dikosongkan. */
export const PEMANDU_DEFAULT_POSITIF =
  "Hal positif apa yang kamu lihat darinya bulan ini?";
export const PEMANDU_DEFAULT_DUKUNGAN =
  "Dukungan apa yang kira-kira ia butuhkan?";

/** Pengingat nada di layar pengisian (PRD 3.3). */
export const PENGINGAT_NADA =
  "Tulislah seperti sedang berbicara langsung dengan siswa — mendukung, bukan menghakimi.";

export const CONTOH_FRAMING = {
  baik: "Masih perlu pendampingan agar lebih konsisten menyelesaikan tugas",
  hindari: "Sering tidak mengerjakan tugas",
};

export const PLACEHOLDER_MOMEN =
  "Ceritakan 1 kejadian nyata bulan ini yang kamu perhatikan dari siswa ini…";

/** Aturan panjang minimum (PRD 3.2 & 5). */
export const MIN_MOMEN = 20;
export const MIN_TEKS_POSITIF = 15;
export const MIN_ELEMEN = 2;
export const MAX_ELEMEN = 5;

export const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function namaBulan(bulan: number): string {
  return NAMA_BULAN[bulan - 1] ?? "";
}

export const ROLES = {
  admin: "admin",
  wali_kelas: "wali_kelas",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
