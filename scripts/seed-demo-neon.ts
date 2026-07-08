/**
 * Seed DATA DEMO ("mentah") ke database aktif (Neon via DATABASE_URL).
 * Tujuan: mengisi semua entitas agar seluruh fungsi bisa dicoba —
 * pengaturan sekolah, 2 wali kelas, 3 kelas, puluhan siswa, dan entri
 * Rapor Jiwa dalam berbagai status (final / draf / belum) untuk 2 bulan.
 *
 * Aman dijalankan ulang (idempoten: melewati data yang sudah ada).
 *
 *   pnpm db:seed-demo
 */
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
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
  pengaturanSekolah,
} from "../lib/db/schema";
import type { ElemenKode } from "../lib/domain";

config({ path: ".env.local" });
config({ path: ".env" });

// ---- konten catatan demo (tulisan contoh, bukan bank kalimat aplikasi) ----
const POSITIF: Record<ElemenKode, string[]> = {
  sikap_karakter: [
    "Menunjukkan tanggung jawab yang tumbuh; hampir selalu menyelesaikan tugas tepat waktu bulan ini.",
    "Jujur mengakui kesalahan saat lupa membawa tugas, lalu langsung memperbaikinya keesokan harinya.",
    "Mulai berinisiatif merapikan kelas tanpa diminta sebelum pelajaran dimulai.",
  ],
  relasi_sosial: [
    "Semakin terbuka dan hangat kepada teman sekelas, mudah diajak bekerja sama.",
    "Menjadi penengah yang baik ketika ada teman yang berselisih saat kerja kelompok.",
    "Terlihat lebih percaya diri berbicara di depan teman-temannya bulan ini.",
  ],
  partisipasi: [
    "Aktif mengangkat tangan dan menjawab pertanyaan selama diskusi kelas.",
    "Terlibat penuh dalam kegiatan gotong royong kelas pekan lalu.",
    "Rutin ikut ekstrakurikuler dan datang lebih awal untuk membantu persiapan.",
  ],
  minat_bakat: [
    "Menunjukkan ketertarikan besar pada praktik jaringan; sering bertanya lebih dalam.",
    "Punya bakat menggambar yang mulai terlihat dari coretan di buku catatannya.",
    "Rasa ingin tahunya tinggi terhadap hal-hal baru di luar materi pelajaran.",
  ],
  semangat: [
    "Terlihat lebih ceria dan bersemangat dibanding bulan lalu.",
    "Membawa energi positif ke kelas; senyumnya menular ke teman-temannya.",
    "Tetap tekun dan tidak mudah menyerah meski materinya cukup menantang.",
  ],
};

const DUKUNGAN: Partial<Record<ElemenKode, string[]>> = {
  sikap_karakter: [
    "Masih perlu pendampingan agar lebih konsisten menyelesaikan tugas.",
    "Perlu sedikit dorongan untuk lebih berani mengambil peran memimpin.",
  ],
  relasi_sosial: ["Butuh ajakan agar mau bergabung dengan kelompok yang lebih luas."],
  partisipasi: ["Bisa kita dorong untuk lebih sering menyampaikan pendapatnya."],
  semangat: ["Perlu perhatian agar semangatnya tetap terjaga di hari-hari yang berat."],
};

const MOMEN = [
  "Saat kerja kelompok pekan lalu, ia diam-diam membantu temannya yang tertinggal materi tanpa diminta.",
  "Ia menenangkan temannya yang menangis di jam istirahat, lalu menemaninya sampai tenang.",
  "Ketika piket kelas, ia bertahan paling akhir untuk memastikan ruangan benar-benar bersih.",
  "Dengan malu-malu ia menunjukkan hasil gambarnya, dan ternyata sangat rapi dan penuh detail.",
  "Ia berani meminta maaf lebih dulu setelah salah paham dengan teman sebangkunya.",
  "Saat temannya kesulitan login praktik, ia sabar membantu langkah demi langkah sampai berhasil.",
];

const ELEMEN_KOMBINASI: ElemenKode[][] = [
  ["sikap_karakter", "relasi_sosial"],
  ["partisipasi", "semangat", "minat_bakat"],
  ["sikap_karakter", "partisipasi"],
  ["minat_bakat", "semangat"],
  ["relasi_sosial", "partisipasi", "sikap_karakter"],
];

const NAMA_TKJ1 = [
  "Adi Nugroho", "Bella Kartika", "Candra Wijaya", "Dewi Lestari",
  "Eko Prasetyo", "Fitri Handayani", "Galih Ramadhan", "Hana Safira",
  "Irfan Maulana", "Julia Anggraini", "Krisna Adi Pratama", "Lina Marlina",
  "Made Surya", "Nadia Puspita", "Oscar Tanjung", "Putri Ayu Ningrum",
];
const NAMA_TKJ2 = [
  "Qori Ramadhani", "Rangga Saputra", "Salsabila Nur", "Taufik Hidayat",
  "Umi Kalsum", "Vino Bastian", "Wulan Sari", "Xaverius Deni",
  "Yoga Pratama", "Zahra Aulia", "Bagas Kurniawan", "Citra Melati",
  "Dimas Anggara", "Elsa Fitriani",
];
const NAMA_RPL1 = [
  "Farhan Aditya", "Gita Savitri", "Hendra Gunawan", "Indah Permata",
  "Joko Susilo", "Kirana Dewi", "Lukman Hakim", "Maya Anggraeni",
  "Nanda Pratama", "Olivia Rahma",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diset di .env.local");
  const db = drizzle(neon(url), { schema });

  const now = new Date();
  const bulan = now.getMonth() + 1;
  const tahun = now.getFullYear();
  const bulanLalu = bulan === 1 ? 12 : bulan - 1;
  const tahunLalu = bulan === 1 ? tahun - 1 : tahun;

  // 1. Tahun ajaran aktif
  let [th] = await db
    .select()
    .from(tahunAjaran)
    .where(eq(tahunAjaran.aktif, true))
    .limit(1);
  if (!th) {
    [th] = await db
      .insert(tahunAjaran)
      .values({ nama: `${tahun}/${tahun + 1}`, aktif: true })
      .returning();
    console.log(`✓ Tahun ajaran ${th.nama} dibuat.`);
  }

  // 2. Pengaturan sekolah
  await db
    .insert(pengaturanSekolah)
    .values({
      id: 1,
      namaSekolah: "SMK Bina Nusantara",
      alamat: "Jl. Merdeka No. 45, Penajam Paser Utara, Kalimantan Timur",
      namaKepsek: "Drs. H. Suryanto, M.Pd.",
      nipKepsek: "196804121994031007",
      kota: "Penajam",
    })
    .onConflictDoUpdate({
      target: pengaturanSekolah.id,
      set: {
        namaSekolah: "SMK Bina Nusantara",
        alamat: "Jl. Merdeka No. 45, Penajam Paser Utara, Kalimantan Timur",
        namaKepsek: "Drs. H. Suryanto, M.Pd.",
        nipKepsek: "196804121994031007",
        kota: "Penajam",
      },
    });
  console.log("✓ Pengaturan sekolah tersimpan.");

  // 3. Wali kelas
  const hashGuru = await bcrypt.hash("guru123", 10);
  async function upsertWali(nama: string, username: string) {
    const [ada] = await db
      .select()
      .from(users)
      .where(eq(users.username, username))
      .limit(1);
    if (ada) return ada;
    const [baru] = await db
      .insert(users)
      .values({ nama, username, passwordHash: hashGuru, role: "wali_kelas", aktif: true })
      .returning();
    return baru;
  }
  const budi = await upsertWali("Budi Santoso, S.Kom.", "budi.santoso");
  const sari = await upsertWali("Sari Wulandari, S.Pd.", "sari.wulandari");
  console.log("✓ 2 akun wali kelas siap (sandi: guru123).");

  // 4. Kelas
  async function upsertKelas(nama: string, waliId: string | null) {
    const [ada] = await db
      .select()
      .from(kelas)
      .where(and(eq(kelas.tahunAjaranId, th.id), eq(kelas.nama, nama)))
      .limit(1);
    if (ada) return ada;
    const [baru] = await db
      .insert(kelas)
      .values({ tahunAjaranId: th.id, nama, waliKelasId: waliId })
      .returning();
    return baru;
  }
  const kTkj1 = await upsertKelas("X TKJ 1", budi.id);
  const kTkj2 = await upsertKelas("X TKJ 2", sari.id);
  const kRpl1 = await upsertKelas("XI RPL 1", null); // sengaja tanpa wali
  console.log("✓ 3 kelas siap (X TKJ 1, X TKJ 2, XI RPL 1).");

  // 5. Siswa
  async function isiSiswa(kelasId: string, nama: string[]) {
    const ada = await db
      .select({ id: siswa.id })
      .from(siswa)
      .where(eq(siswa.kelasId, kelasId));
    if (ada.length > 0) return;
    await db.insert(siswa).values(
      nama.map((n, i) => ({
        kelasId,
        nama: n,
        nisn: String(3200000000 + Math.floor(Math.random() * 89999999)),
        jenisKelamin: (i % 2 === 0 ? "L" : "P") as "L" | "P",
      }))
    );
  }
  await isiSiswa(kTkj1.id, NAMA_TKJ1);
  await isiSiswa(kTkj2.id, NAMA_TKJ2);
  await isiSiswa(kRpl1.id, NAMA_RPL1);
  console.log("✓ Siswa terisi di ketiga kelas.");

  // 6. Entri Rapor Jiwa untuk X TKJ 1
  const siswaTkj1 = await db
    .select()
    .from(siswa)
    .where(eq(siswa.kelasId, kTkj1.id));

  async function buatEntri(
    siswaId: string,
    b: number,
    t: number,
    status: "draft" | "final",
    komboIdx: number,
    momenIdx: number,
    penulis: string
  ) {
    const [sudah] = await db
      .select({ id: raporJiwa.id })
      .from(raporJiwa)
      .where(
        and(
          eq(raporJiwa.siswaId, siswaId),
          eq(raporJiwa.bulan, b),
          eq(raporJiwa.tahun, t)
        )
      )
      .limit(1);
    if (sudah) return;

    const kombo = pick(ELEMEN_KOMBINASI, komboIdx);
    const [r] = await db
      .insert(raporJiwa)
      .values({
        siswaId,
        bulan: b,
        tahun: t,
        momenSpesifik: pick(MOMEN, momenIdx),
        status,
        ditulisOleh: penulis,
        finalizedAt: status === "final" ? new Date() : null,
      })
      .returning();

    await db.insert(raporJiwaItem).values(
      kombo.map((el, i) => ({
        raporJiwaId: r.id,
        elemen: el,
        teksPositif: pick(POSITIF[el], komboIdx + i),
        teksDukungan: DUKUNGAN[el] ? pick(DUKUNGAN[el]!, momenIdx) : null,
        urutan: i,
      }))
    );
  }

  // Bulan berjalan: 9 final, 3 draf, sisanya belum
  let idx = 0;
  for (const s of siswaTkj1) {
    if (idx < 9) {
      await buatEntri(s.id, bulan, tahun, "final", idx, idx, budi.id);
    } else if (idx < 12) {
      await buatEntri(s.id, bulan, tahun, "draft", idx, idx, budi.id);
    }
    idx++;
  }
  // Bulan lalu: 6 siswa pertama final (untuk timeline riwayat)
  for (let i = 0; i < 6 && i < siswaTkj1.length; i++) {
    await buatEntri(siswaTkj1[i].id, bulanLalu, tahunLalu, "final", i + 1, i + 2, budi.id);
  }

  // X TKJ 2: beberapa final agar dashboard admin bervariasi
  const siswaTkj2 = await db
    .select()
    .from(siswa)
    .where(eq(siswa.kelasId, kTkj2.id));
  for (let i = 0; i < 4 && i < siswaTkj2.length; i++) {
    await buatEntri(siswaTkj2[i].id, bulan, tahun, "final", i, i + 1, sari.id);
  }

  console.log("✓ Entri Rapor Jiwa demo dibuat (final/draf/riwayat).");
  console.log("\n=== RINGKASAN AKUN ===");
  console.log("Admin        : admin / (SEED_ADMIN_PASSWORD, mis. admin123)");
  console.log("Wali X TKJ 1 : budi.santoso / guru123");
  console.log("Wali X TKJ 2 : sari.wulandari / guru123");
  console.log("\n✅ Seed data demo selesai.");
}

main().catch((e) => {
  console.error("✗ Seed demo gagal:", e);
  process.exit(1);
});
