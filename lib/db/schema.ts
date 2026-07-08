import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * Skema database Rapor Jiwa — mengikuti PRD bagian 5 secara persis.
 * Nama tabel & kolom snake_case. Single-tenant (satu instalasi = satu sekolah).
 */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  nama: text("nama").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull(), // 'admin' | 'wali_kelas'
  aktif: boolean("aktif").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const tahunAjaran = pgTable("tahun_ajaran", {
  id: uuid("id").primaryKey().defaultRandom(),
  nama: text("nama").notNull(), // contoh: "2026/2027"
  aktif: boolean("aktif").notNull().default(false), // hanya satu yang aktif
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const kelas = pgTable(
  "kelas",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tahunAjaranId: uuid("tahun_ajaran_id")
      .notNull()
      .references(() => tahunAjaran.id, { onDelete: "cascade" }),
    nama: text("nama").notNull(), // contoh: "X TKJ 1"
    waliKelasId: uuid("wali_kelas_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [unique("kelas_tahun_nama_unik").on(t.tahunAjaranId, t.nama)]
);

export const siswa = pgTable("siswa", {
  id: uuid("id").primaryKey().defaultRandom(),
  kelasId: uuid("kelas_id")
    .notNull()
    .references(() => kelas.id, { onDelete: "cascade" }),
  nama: text("nama").notNull(),
  nisn: text("nisn"),
  jenisKelamin: text("jenis_kelamin"), // 'L' | 'P'
  aktif: boolean("aktif").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const raporJiwa = pgTable(
  "rapor_jiwa",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siswaId: uuid("siswa_id")
      .notNull()
      .references(() => siswa.id, { onDelete: "cascade" }),
    bulan: integer("bulan").notNull(), // 1..12
    tahun: integer("tahun").notNull(), // contoh 2026
    momenSpesifik: text("momen_spesifik").notNull().default(""),
    status: text("status").notNull().default("draft"), // 'draft' | 'final'
    ditulisOleh: uuid("ditulis_oleh")
      .notNull()
      .references(() => users.id),
    finalizedAt: timestamp("finalized_at", { withTimezone: true }),
    printedAt: timestamp("printed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [unique("rapor_siswa_bulan_tahun_unik").on(t.siswaId, t.bulan, t.tahun)]
);

export const raporJiwaItem = pgTable(
  "rapor_jiwa_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    raporJiwaId: uuid("rapor_jiwa_id")
      .notNull()
      .references(() => raporJiwa.id, { onDelete: "cascade" }),
    elemen: text("elemen").notNull(), // enum 5 elemen
    teksPositif: text("teks_positif").notNull(),
    teksDukungan: text("teks_dukungan"),
    urutan: integer("urutan").notNull().default(0),
  },
  (t) => [unique("rapor_item_elemen_unik").on(t.raporJiwaId, t.elemen)]
);

export const elemenKustom = pgTable("elemen_kustom", {
  id: uuid("id").primaryKey().defaultRandom(),
  kode: text("kode").notNull().unique(), // slug unik, dipakai di rapor_jiwa_item.elemen
  label: text("label").notNull(),
  deskripsi: text("deskripsi"),
  pemanduPositif: text("pemandu_positif"),
  pemanduDukungan: text("pemandu_dukungan"),
  dibuatOleh: uuid("dibuat_oleh")
    .notNull()
    .references(() => users.id),
  aktif: boolean("aktif").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const pengaturanSekolah = pgTable("pengaturan_sekolah", {
  id: integer("id").primaryKey().default(1),
  namaSekolah: text("nama_sekolah").notNull().default(""),
  alamat: text("alamat"),
  namaKepsek: text("nama_kepsek"),
  nipKepsek: text("nip_kepsek"),
  logoUrl: text("logo_url"),
  kota: text("kota"), // untuk tanggal cetak "Penajam, 6 Juli 2026"
});

export type User = typeof users.$inferSelect;
export type TahunAjaran = typeof tahunAjaran.$inferSelect;
export type Kelas = typeof kelas.$inferSelect;
export type Siswa = typeof siswa.$inferSelect;
export type RaporJiwa = typeof raporJiwa.$inferSelect;
export type RaporJiwaItem = typeof raporJiwaItem.$inferSelect;
export type ElemenKustom = typeof elemenKustom.$inferSelect;
export type PengaturanSekolah = typeof pengaturanSekolah.$inferSelect;
