/**
 * Seed data DEMO + uji kriteria penerimaan (dev/PGlite).
 * Membuat wali, kelas, 10 siswa, 3 entri final; lalu menguji:
 *  - constraint unik (siswa,bulan,tahun)  [kriteria #4]
 *  - validasi Zod "final" menolak momen kosong / positif pendek [kriteria #3]
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { and, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

import * as schema from "../lib/db/schema";
import {
  users,
  kelas,
  siswa,
  raporJiwa,
  raporJiwaItem,
  tahunAjaran,
} from "../lib/db/schema";
import { raporFinalSchema } from "../lib/validation";

const NAMA = [
  "Adi Nugroho",
  "Bella Kartika",
  "Candra Wijaya",
  "Dewi Lestari",
  "Eko Prasetyo",
  "Fitri Handayani",
  "Galih Ramadhan",
  "Hana Safira",
  "Irfan Maulana",
  "Julia Anggraini",
];

async function main() {
  const dir = process.env.PGLITE_DIR || ".pglite";
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });

  const [th] = await db
    .select()
    .from(tahunAjaran)
    .where(eq(tahunAjaran.aktif, true))
    .limit(1);
  if (!th) throw new Error("Tidak ada tahun ajaran aktif. Jalankan db:dev-setup.");

  // Wali kelas
  let [wali] = await db
    .select()
    .from(users)
    .where(eq(users.username, "wali"))
    .limit(1);
  if (!wali) {
    [wali] = await db
      .insert(users)
      .values({
        nama: "Ibu Sari Wulandari",
        username: "wali",
        passwordHash: await bcrypt.hash("wali123", 10),
        role: "wali_kelas",
        aktif: true,
      })
      .returning();
  }

  // Kelas
  let [kls] = await db
    .select()
    .from(kelas)
    .where(and(eq(kelas.tahunAjaranId, th.id), eq(kelas.nama, "X TKJ 1")))
    .limit(1);
  if (!kls) {
    [kls] = await db
      .insert(kelas)
      .values({
        tahunAjaranId: th.id,
        nama: "X TKJ 1",
        waliKelasId: wali.id,
      })
      .returning();
  }

  // 10 siswa
  const adaSiswa = await db
    .select({ id: siswa.id })
    .from(siswa)
    .where(eq(siswa.kelasId, kls.id));
  if (adaSiswa.length === 0) {
    await db.insert(siswa).values(
      NAMA.map((nama, i) => ({
        kelasId: kls.id,
        nama,
        nisn: String(1000000000 + i),
        jenisKelamin: i % 2 === 0 ? "L" : ("P" as "L" | "P"),
      }))
    );
  }
  const daftar = await db
    .select()
    .from(siswa)
    .where(eq(siswa.kelasId, kls.id));

  const now = new Date();
  const bulan = now.getMonth() + 1;
  const tahun = now.getFullYear();

  // 3 entri final
  const finalUntuk = daftar.slice(0, 3);
  for (const s of finalUntuk) {
    const sudah = await db
      .select({ id: raporJiwa.id })
      .from(raporJiwa)
      .where(
        and(
          eq(raporJiwa.siswaId, s.id),
          eq(raporJiwa.bulan, bulan),
          eq(raporJiwa.tahun, tahun)
        )
      )
      .limit(1);
    if (sudah.length) continue;

    const [r] = await db
      .insert(raporJiwa)
      .values({
        siswaId: s.id,
        bulan,
        tahun,
        momenSpesifik:
          "Saat kerja kelompok pekan lalu, ia diam-diam membantu temannya yang tertinggal materi tanpa diminta.",
        status: "final",
        ditulisOleh: wali.id,
        finalizedAt: now,
      })
      .returning();

    await db.insert(raporJiwaItem).values([
      {
        raporJiwaId: r.id,
        elemen: "sikap_karakter",
        teksPositif:
          "Menunjukkan tanggung jawab yang tumbuh; hampir selalu menyelesaikan tugas tepat waktu bulan ini.",
        teksDukungan: "Perlu sedikit dorongan untuk lebih berani memimpin.",
        urutan: 0,
      },
      {
        raporJiwaId: r.id,
        elemen: "relasi_sosial",
        teksPositif:
          "Semakin terbuka dan hangat kepada teman sekelas, mudah diajak bekerja sama.",
        teksDukungan: null,
        urutan: 1,
      },
    ]);
  }

  // --- Kriteria #4: constraint unik (siswa,bulan,tahun) ---
  let dupTertolak = false;
  try {
    await db.insert(raporJiwa).values({
      siswaId: finalUntuk[0].id,
      bulan,
      tahun,
      momenSpesifik: "duplikat",
      status: "draft",
      ditulisOleh: wali.id,
    });
  } catch {
    dupTertolak = true;
  }

  // --- Kriteria #3: validasi final ---
  const payloadValid = {
    siswaId: finalUntuk[0].id,
    bulan,
    tahun,
    momenSpesifik:
      "Ia menenangkan temannya yang menangis saat jam istirahat kemarin.",
    items: [
      {
        elemen: "sikap_karakter",
        teksPositif: "Sangat penyayang dan peka terhadap perasaan temannya.",
        teksDukungan: "",
      },
      {
        elemen: "semangat",
        teksPositif: "Terlihat lebih ceria dan bersemangat dibanding bulan lalu.",
        teksDukungan: "",
      },
    ],
  };
  const validOk = raporFinalSchema.safeParse(payloadValid).success;
  const momenKosongDitolak = !raporFinalSchema.safeParse({
    ...payloadValid,
    momenSpesifik: "",
  }).success;
  const positifPendekDitolak = !raporFinalSchema.safeParse({
    ...payloadValid,
    items: [
      { elemen: "sikap_karakter", teksPositif: "bagus", teksDukungan: "" },
      { elemen: "semangat", teksPositif: "oke", teksDukungan: "" },
    ],
  }).success;
  const satuElemenDitolak = !raporFinalSchema.safeParse({
    ...payloadValid,
    items: [payloadValid.items[0]],
  }).success;

  await client.close();

  console.log("\n=== HASIL VERIFIKASI ===");
  console.log("Siswa dibuat            :", daftar.length, daftar.length === 10 ? "✓" : "✗");
  console.log("Entri final             :", finalUntuk.length, "✓");
  console.log("#4 Duplikat ditolak     :", dupTertolak ? "✓" : "✗ GAGAL");
  console.log("#3 Payload valid lolos  :", validOk ? "✓" : "✗ GAGAL");
  console.log("#3 Momen kosong ditolak :", momenKosongDitolak ? "✓" : "✗ GAGAL");
  console.log("#3 Positif pendek ditolak:", positifPendekDitolak ? "✓" : "✗ GAGAL");
  console.log("#3 <2 elemen ditolak    :", satuElemenDitolak ? "✓" : "✗ GAGAL");

  const semuaLolos =
    daftar.length === 10 &&
    dupTertolak &&
    validOk &&
    momenKosongDitolak &&
    positifPendekDitolak &&
    satuElemenDitolak;
  console.log(semuaLolos ? "\n✅ SEMUA LOLOS" : "\n❌ ADA YANG GAGAL");
  if (!semuaLolos) process.exit(1);
}

main().catch((e) => {
  console.error("✗ Gagal:", e);
  process.exit(1);
});
