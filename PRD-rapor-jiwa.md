# PRD — Rapor Jiwa

**Produk:** Rapor Jiwa (sistem catatan perhatian bulanan siswa)
**Pemilik produk:** Astrodigiso (CV. Astro Digital Solution)
**Versi dokumen:** 1.1 — 6 Juli 2026 (revisi: bank kalimat dihapus, diganti pertanyaan pemandu)
**Target pembaca dokumen:** AI coding agent / developer yang akan membangun sistem ini secara utuh

---

## 1. Latar Belakang & Tujuan Produk

### 1.1 Masalah
Sekolah target umumnya menerima siswa dengan tingkat kenakalan sedang hingga tinggi. Akar masalah yang paling umum adalah **kurangnya perhatian** yang diterima siswa, baik di rumah maupun di sekolah. Sistem penilaian akademik yang ada (rapor nilai) tidak menyentuh masalah ini — siswa hanya "dinilai", tidak "diperhatikan".

### 1.2 Solusi
**Rapor Jiwa** adalah sistem pencatatan observasi bulanan oleh wali kelas tentang setiap siswa, yang hasilnya **dicetak fisik** dan diserahkan kepada siswa setiap bulan sebagai bentuk perhatian nyata dari guru/sekolah. Output cetaknya berbentuk **rapor deskripsi naratif** bergaya surat personal — bukan tabel nilai.

### 1.3 Prinsip Produk (WAJIB dipatuhi di semua keputusan implementasi)
1. **Catat, bukan nilai.** Ini catatan observasi dan apresiasi, bukan asesmen psikologis atau penilaian akademik. Tidak ada angka, skor, atau ranking di mana pun dalam sistem ini.
2. **Personal, bukan template.** Seluruh catatan adalah **tulisan asli guru** — sistem TIDAK menyediakan bank kalimat, template kalimat jadi, autocomplete kalimat, atau bantuan AI untuk menulis catatan. Sistem hanya menyediakan pertanyaan pemandu (guiding questions) statis untuk membantu guru memulai.
3. **Nada mendukung, bukan menghakimi.** Seluruh label UI, pertanyaan pemandu, dan micro-copy menggunakan framing positif/suportif.
4. **Sederhana untuk guru.** Target waktu pengisian ±3–5 menit per siswa (tulisan asli, bukan template). Setiap layar meminimalkan klik dan input.
5. **Cetak adalah produk akhir.** Kualitas tampilan hasil cetak sama pentingnya dengan aplikasi itu sendiri.

### 1.4 Di Luar Cakupan (OUT OF SCOPE — jangan dibangun)
- Modul BK/konseling (akan jadi sistem terpisah di masa depan)
- Nilai akademik, leger, ranking, Tujuan Pembelajaran
- Sinkronisasi Dapodik
- Portal orang tua / siswa (fase mendatang, bukan MVP)
- Notifikasi WhatsApp/email (fase mendatang)

---

## 2. Pengguna & Peran

| Peran | Deskripsi | Hak akses |
|---|---|---|
| **Admin Sekolah** | Operator sekolah | Kelola tahun ajaran, kelas, siswa, akun guru, pengaturan sekolah (nama, logo, kepala sekolah), lihat progres pengisian semua kelas |
| **Wali Kelas** | Guru yang mengisi Rapor Jiwa | Hanya melihat & mengisi siswa di kelas yang diampunya, mencetak rapor kelasnya, melihat riwayat/timeline siswa kelasnya |

- Autentikasi: **Auth.js (NextAuth v5) dengan Credentials provider** (username/email + password, hash dengan bcrypt).
- Single-tenant: satu instalasi = satu sekolah. Tidak perlu tabel multi-sekolah.
- Middleware proteksi route berdasarkan role.

---

## 3. Konsep Domain Inti

### 3.1 Lima Elemen Perhatian
Setiap entri bulanan mengacu pada 5 elemen observasi berikut (enum tetap di sistem):

| Kode | Elemen | Deskripsi singkat |
|---|---|---|
| `sikap_karakter` | Sikap & Karakter | Kedisiplinan, tanggung jawab, kejujuran, inisiatif |
| `relasi_sosial` | Relasi Sosial | Interaksi dengan teman, keterbukaan, keterlibatan sosial |
| `partisipasi` | Partisipasi & Kontribusi | Keterlibatan di kelas, kegiatan sekolah, ekstrakurikuler |
| `minat_bakat` | Minat, Bakat & Potensi | Hal spesifik yang menonjol: seni, olahraga, rasa ingin tahu, keterampilan |
| `semangat` | Semangat & Kehadiran Emosional | Pola yang terlihat kasat mata: lebih ceria, lebih pendiam, dsb. (observasi, bukan diagnosa) |

### 3.2 Aturan Pengisian per Siswa per Bulan
- Wali kelas memilih **minimal 2, maksimal 5 elemen** yang paling relevan bulan itu (tidak wajib semua — mencegah template kosong).
- Setiap elemen terpilih berisi dua field tulis-bebas (murni tulisan guru):
  - **Hal positif yang menonjol** — wajib, minimal 15 karakter
  - **Hal yang perlu didukung** — opsional
- **Momen spesifik bulan ini** — WAJIB, satu textarea per siswa (bukan per elemen), minimal 20 karakter. Placeholder: *"Ceritakan 1 kejadian nyata bulan ini yang kamu perhatikan dari siswa ini…"*
- Status entri: `draft` → `final`. Hanya entri `final` yang bisa dicetak. Entri `final` masih bisa dikembalikan ke draft oleh penulisnya selama periode bulan berjalan.

### 3.3 Pertanyaan Pemandu (pengganti bank kalimat — TIDAK ada bank kalimat di sistem ini)
Seluruh catatan adalah tulisan asli guru. Untuk membantu guru memulai (bukan menuliskan untuknya), setiap elemen menampilkan **pertanyaan pemandu statis** sebagai teks bantu/placeholder di dekat field:

| Elemen | Pemandu "Hal positif" | Pemandu "Hal yang perlu didukung" |
|---|---|---|
| Sikap & Karakter | "Sikap baik apa yang kamu lihat darinya bulan ini?" | "Sikap apa yang ingin kamu bantu ia kembangkan?" |
| Relasi Sosial | "Bagaimana ia berinteraksi dengan teman-temannya bulan ini?" | "Dukungan apa yang ia butuhkan dalam pergaulannya?" |
| Partisipasi & Kontribusi | "Kapan ia terlihat terlibat atau berkontribusi?" | "Bagaimana kita bisa mendorongnya lebih terlibat?" |
| Minat, Bakat & Potensi | "Potensi atau ketertarikan apa yang mulai terlihat?" | "Bagaimana potensi itu bisa difasilitasi?" |
| Semangat & Kehadiran Emosional | "Bagaimana semangat dan pembawaannya bulan ini?" | "Perhatian seperti apa yang kira-kira ia butuhkan?" |

- Pertanyaan pemandu bersifat statis (hardcode/konstanta), bukan data yang dikelola admin.
- UI juga menampilkan pengingat nada singkat di layar pengisian: *"Tulislah seperti sedang berbicara langsung dengan siswa — mendukung, bukan menghakimi."* Contoh framing: ✅ "Masih perlu pendampingan agar lebih konsisten menyelesaikan tugas" — ❌ "Sering tidak mengerjakan tugas".

---

## 4. Arsitektur & Tech Stack (WAJIB — jangan diganti)

| Lapisan | Teknologi |
|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** |
| UI | **Tailwind CSS + shadcn/ui** — gunakan **shadcn MCP** untuk menambahkan komponen |
| Database | **Neon PostgreSQL** (serverless) |
| ORM | **Drizzle ORM** + drizzle-kit untuk migrasi |
| Auth | **Auth.js (NextAuth v5)** Credentials provider |
| Deployment | **Vercel** |
| Cetak | **CSS print media query** (window.print) — bukan library PDF server-side untuk MVP |

Ketentuan teknis:
- Koneksi Neon melalui `@neondatabase/serverless` (HTTP driver) untuk kompatibilitas edge/Vercel; connection string dari env `DATABASE_URL`.
- Semua mutasi lewat **Server Actions** dengan validasi **Zod**.
- Struktur folder: `app/(auth)`, `app/(dashboard)`, `app/cetak`, `lib/db/schema.ts`, `lib/db/queries/`, `components/ui` (shadcn), `components/rapor/`.
- Mobile-first responsive: guru kemungkinan mengisi dari HP.

---

## 5. Skema Database (Drizzle / PostgreSQL)

Implementasikan persis skema berikut (nama tabel & kolom snake_case):

```
users
  id            uuid pk default gen_random_uuid()
  nama          text not null
  username      text not null unique
  password_hash text not null
  role          text not null  -- 'admin' | 'wali_kelas'
  aktif         boolean not null default true
  created_at    timestamptz not null default now()

tahun_ajaran
  id        uuid pk
  nama      text not null           -- contoh: "2026/2027"
  aktif     boolean not null default false  -- hanya satu yang aktif
  created_at timestamptz

kelas
  id              uuid pk
  tahun_ajaran_id uuid fk -> tahun_ajaran.id not null
  nama            text not null      -- contoh: "X TKJ 1"
  wali_kelas_id   uuid fk -> users.id null
  created_at      timestamptz
  unique(tahun_ajaran_id, nama)

siswa
  id            uuid pk
  kelas_id      uuid fk -> kelas.id not null
  nama          text not null
  nisn          text null
  jenis_kelamin text null            -- 'L' | 'P'
  aktif         boolean not null default true
  created_at    timestamptz

rapor_jiwa
  id          uuid pk
  siswa_id    uuid fk -> siswa.id not null
  bulan       int not null      -- 1..12
  tahun       int not null      -- contoh 2026
  momen_spesifik text not null default ''
  status      text not null default 'draft'  -- 'draft' | 'final'
  ditulis_oleh uuid fk -> users.id not null
  finalized_at timestamptz null
  printed_at   timestamptz null
  created_at  timestamptz
  updated_at  timestamptz
  unique(siswa_id, bulan, tahun)

rapor_jiwa_item
  id              uuid pk
  rapor_jiwa_id   uuid fk -> rapor_jiwa.id not null on delete cascade
  elemen          text not null   -- enum 5 elemen
  teks_positif    text not null
  teks_dukungan   text null
  urutan          int not null default 0
  unique(rapor_jiwa_id, elemen)

pengaturan_sekolah   -- satu baris saja (key-value atau single row)
  id              int pk default 1
  nama_sekolah    text not null default ''
  alamat          text null
  nama_kepsek     text null
  nip_kepsek      text null
  logo_url        text null
  kota            text null       -- untuk tanggal cetak "Penajam, 6 Juli 2026"
```

Seed wajib: 1 user admin default (`admin` / password dari env `SEED_ADMIN_PASSWORD`), 1 tahun ajaran aktif.

---

## 6. Desain Visual & UI

### 6.1 Identitas visual
- **Palet warna: biru soft + putih.** Contoh token (boleh disempurnakan asal tetap biru soft):
  - Primary: `#4A90D9` (soft blue), hover `#3A7BC4`
  - Background aplikasi: `#F7FAFD`
  - Surface/kartu: `#FFFFFF` dengan border `#E3EDF7`
  - Aksen sekunder: `#DCEBFA` (soft blue muda untuk badge/highlight)
  - Teks utama: `#1E2A38`, teks sekunder `#5B7089`
  - Sukses `#3CB878`, peringatan `#F0A83C` (dipakai hemat)
- Konfigurasikan palet ini sebagai CSS variables di theme shadcn (`--primary`, `--background`, dst.) agar konsisten di seluruh komponen.
- Gaya keseluruhan: **modern, bersih, lapang** — rounded-xl pada kartu, shadow lembut, whitespace besar, tipografi jelas (Inter atau Plus Jakarta Sans).
- Nuansa produk hangat dan manusiawi (ini produk tentang perhatian, bukan dashboard korporat kaku) — boleh gunakan ilustrasi/ikon lembut (lucide-react) dan micro-copy ramah Bahasa Indonesia.

### 6.2 Komponen
- Semua UI dashboard & admin menggunakan **shadcn/ui**, ditambahkan via **shadcn MCP**: Button, Card, Dialog, Sheet, Form, Input, Textarea, Select, Badge, Tabs, Table, Progress, Avatar, Sonner (toast), Skeleton, Command.
- Loading state pakai Skeleton; feedback aksi pakai toast Sonner.

---

## 7. Halaman & Alur (MVP)

### 7.1 `/login`
Form sederhana username + password, kartu di tengah, logo sekolah bila ada.

### 7.2 `/dashboard` (kedua role, konten menyesuaikan)
- **Wali kelas:** kartu ringkasan bulan berjalan — "Kelas X TKJ 1 · Juli 2026 · 18/32 siswa terisi", progress bar, tombol besar **"Lanjutkan Pengisian"**, daftar siswa yang belum terisi.
- **Admin:** progres pengisian per kelas (tabel/kartu: kelas, wali, % terisi, status), pemilih bulan/tahun.

### 7.3 `/pengisian` — layar inti untuk wali kelas (prioritaskan UX layar ini)
Model **roll-call / satu siswa per layar** (bukan tabel besar):
- Header: nama & foto-inisial siswa, posisi "Siswa 5 dari 32", navigasi Sebelumnya/Berikutnya, pemilih bulan.
- Bagian pilih elemen: 5 kartu elemen (chip/toggle), pilih 2–5.
- Untuk tiap elemen terpilih: dua textarea tulis-bebas — **"Hal positif yang menonjol"** (wajib, min. 15 karakter) dan **"Hal yang perlu didukung"** (opsional) — masing-masing dengan pertanyaan pemandu (lihat 3.3) sebagai placeholder/teks bantu. TIDAK ada tombol bank kalimat, autocomplete, atau saran kalimat otomatis.
- Bagian **Momen spesifik bulan ini**: textarea wajib min. 20 karakter, dengan hint yang menjelaskan kenapa bagian ini penting.
- Aksi: **Simpan Draft** (auto-save saat pindah siswa juga), **Tandai Final**.
- Sidebar/Sheet daftar siswa dengan indikator status (belum / draft / final) untuk lompat cepat.
- Harus nyaman dipakai di HP (satu kolom, tombol besar).

### 7.4 `/cetak` — pratinjau & cetak (wali kelas)
- Pilih bulan → daftar siswa berstatus final → pilih satu / pilih semua → **Pratinjau** → **Cetak** (window.print).
- Mendukung cetak massal: semua siswa terpilih dirender berurutan, satu siswa per halaman (`page-break-after`).
- Setelah cetak, set `printed_at`.

### 7.5 Layout cetak (bagian terpenting kedua setelah layar pengisian)
Format **A5 potret** (efisien kertas, terasa seperti "surat", bukan formulir). Gaya **rapor deskripsi naratif / surat personal**:
- Kop ringkas: logo + nama sekolah (kecil, elegan), judul **"Rapor Jiwa"** + subjudul "Catatan Perhatian Bulanan", bulan & tahun.
- Identitas siswa: nama (menonjol), kelas.
- Isi utama mengalir sebagai **narasi**, bukan tabel: setiap elemen terpilih dirender sebagai paragraf pendek dengan judul elemen kecil di atasnya; teks positif dan teks dukungan digabung mengalir natural.
- Blok **"Momen yang kami ingat bulan ini"** ditampilkan menonjol (kartu soft blue muda / kutipan) — ini jantung dokumennya.
- Penutup tetap: kalimat hangat singkat, mis. *"Terima kasih sudah menjadi bagian dari kelas kami bulan ini."*
- Tanda tangan: kota + tanggal, Wali Kelas (nama), mengetahui Kepala Sekolah (nama & NIP) — ambil dari pengaturan_sekolah.
- CSS print: sembunyikan seluruh chrome aplikasi, warna tetap terbaca saat cetak hitam-putih, margin aman printer, `@page { size: A5 portrait; }`.

### 7.6 `/siswa/[id]` — timeline riwayat (wali kelas & admin)
Riwayat entri per siswa lintas bulan sebagai timeline vertikal — memperlihatkan perkembangan longitudinal. Read-only kecuali entri bulan berjalan.

### 7.7 Halaman admin
- `/admin/kelas` — CRUD kelas + assign wali kelas (per tahun ajaran aktif).
- `/admin/siswa` — CRUD siswa + **import Excel/CSV** (kolom: nama, nisn, jenis_kelamin, kelas) dengan pratinjau sebelum simpan.
- `/admin/guru` — CRUD akun wali kelas (generate password awal).
- `/admin/pengaturan` — profil sekolah, kepala sekolah, logo, tahun ajaran (buat & aktifkan).

---

## 8. MVP — Cakupan & Prioritas Build

### Fase MVP (bangun sekarang, urut prioritas)
1. Setup proyek: Next.js + Tailwind + shadcn (via shadcn MCP) + Drizzle + Neon + Auth.js, theme biru soft.
2. Skema DB lengkap + migrasi + seed (admin, tahun ajaran).
3. Auth + proteksi role.
4. Admin: pengaturan sekolah, tahun ajaran, kelas, guru, siswa (termasuk import CSV/Excel).
5. **Layar pengisian roll-call** (7.3) — kualitas UX tertinggi di sini.
6. **Layout cetak A5** (7.5) — kualitas visual tertinggi di sini.
7. Dashboard progres (wali & admin).
8. Timeline riwayat siswa.

### Bukan MVP (jangan dibangun sekarang, cukup jangan menghalangi arsitektur)
- Portal orang tua/siswa, notifikasi WA, ekspor PDF server-side (Browsershot), analitik tren otomatis, multi-sekolah.

---

## 9. Kriteria Penerimaan (Acceptance Criteria)

1. Wali kelas dapat login, hanya melihat kelas & siswa miliknya.
2. Wali kelas dapat mengisi entri satu siswa dalam ≤5 menit: pilih 2 elemen, menulis catatan positif untuk masing-masing, menulis momen spesifik, tandai final.
3. Entri tanpa momen spesifik (≥20 karakter) atau dengan elemen terpilih yang teks positifnya kosong/kurang dari 15 karakter TIDAK bisa ditandai final — validasi Zod di server, bukan hanya client.
4. Tidak ada duplikasi entri untuk siswa+bulan+tahun yang sama (constraint DB terverifikasi).
5. Cetak massal 30 siswa menghasilkan 30 halaman A5 rapi, satu siswa per halaman, tanpa elemen UI aplikasi ikut tercetak.
6. Hasil cetak berbentuk narasi deskriptif yang enak dibaca — bukan tabel — dengan momen spesifik tampil menonjol.
7. Dashboard menunjukkan progres akurat (jumlah final vs total siswa aktif) per bulan.
8. Seluruh layar berfungsi baik di layar HP 390px.
9. Import siswa dari CSV/Excel 100+ baris berjalan dengan pratinjau & laporan error per baris.
10. Semua teks UI dalam Bahasa Indonesia yang ramah dan suportif.

---

## 10. Catatan untuk AI Agent

- Jangan menambahkan fitur di luar cakupan (khususnya modul BK/konseling — sengaja dikecualikan).
- Jangan menambahkan skor/angka/rating dalam bentuk apa pun pada entri siswa.
- Jangan menambahkan bank kalimat, template kalimat, saran kalimat otomatis, atau fitur AI-generated text untuk isi catatan — keaslian tulisan guru adalah nilai inti produk.
- Gunakan Bahasa Indonesia untuk seluruh UI, seed data, dan micro-copy.
- Kualitas dua layar ini menentukan keberhasilan produk: **layar pengisian roll-call** dan **hasil cetak A5**. Alokasikan usaha terbesar di sana.
- Tulis README berisi: setup env (`DATABASE_URL`, `AUTH_SECRET`, `SEED_ADMIN_PASSWORD`), perintah migrasi & seed, dan cara deploy ke Vercel.
