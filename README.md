# Rapor Jiwa

Sistem pencatatan **perhatian bulanan** wali kelas untuk setiap siswa. Output akhirnya adalah **rapor deskripsi naratif** bergaya surat personal yang dicetak fisik (A5) dan diberikan kepada siswa setiap bulan.

> Prinsip produk: **catat, bukan nilai.** Tidak ada angka/skor, tidak ada bank kalimat — seluruh catatan adalah tulisan asli guru. Sistem hanya menyediakan *pertanyaan pemandu* statis.

## Tech stack

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 15 (App Router) + TypeScript |
| UI | Tailwind CSS v4 + shadcn/ui (varian Base UI) |
| Database | Neon PostgreSQL (serverless) |
| ORM | Drizzle ORM + drizzle-kit |
| Auth | Auth.js (NextAuth v5), Credentials + bcrypt |
| Cetak | CSS print media query (`window.print`) |
| Deploy | Vercel |

## Peran

- **Admin sekolah** — kelola tahun ajaran, kelas, siswa (termasuk import CSV/Excel), akun wali kelas, profil sekolah; lihat progres semua kelas.
- **Wali kelas** — isi Rapor Jiwa siswa kelasnya (layar roll-call), cetak rapor, lihat timeline riwayat siswa.

---

## Menjalankan secara lokal

### 1. Prasyarat
- Node.js 20+
- pnpm (`npm i -g pnpm`)

### 2. Install dependency
```bash
pnpm install
```

### 3. Konfigurasi environment
Salin `.env.example` menjadi `.env.local` lalu isi:
```bash
cp .env.example .env.local
```
```
DATABASE_URL=postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require
AUTH_SECRET=            # generate: npx auth secret
SEED_ADMIN_PASSWORD=    # kata sandi awal untuk akun "admin"
```

- `DATABASE_URL` — connection string **Neon** (pakai koneksi *Pooled*).
- `AUTH_SECRET` — jalankan `npx auth secret` untuk membuatnya.
- `SEED_ADMIN_PASSWORD` — kata sandi admin awal saat seed.

### 4. Migrasi & seed (Neon)
```bash
pnpm db:generate   # (opsional) buat ulang file migrasi dari schema
pnpm db:migrate    # terapkan migrasi ke database Neon
pnpm db:seed       # seed: 1 admin (username: admin), 1 tahun ajaran aktif, baris pengaturan
```
> `db:migrate` dan `db:seed` aman dijalankan ulang (idempoten).

### 5. Jalankan
```bash
pnpm dev
```
Buka http://localhost:3000 dan masuk sebagai `admin` dengan `SEED_ADMIN_PASSWORD`.

### Menjalankan tanpa Neon (opsional, khusus pengembangan)
Jika `DATABASE_URL` **tidak** diset saat `NODE_ENV != production`, aplikasi otomatis memakai **PGlite** (PostgreSQL in-process berbasis WASM) sebagai database lokal di folder `./.pglite` — berguna untuk mencoba aplikasi tanpa menyiapkan Neon. Produksi tetap memakai Neon.
```bash
pnpm db:dev-setup   # migrasi + seed ke PGlite lokal (admin / admin123)
pnpm dev
```

---

## Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Di Vercel: **New Project** → import repo. Framework terdeteksi otomatis (Next.js).
3. **Environment Variables** (Production & Preview):
   - `DATABASE_URL` — connection string Neon (Pooled).
   - `AUTH_SECRET` — hasil `npx auth secret`.
   - `SEED_ADMIN_PASSWORD` — hanya diperlukan bila menjalankan seed.
4. Terapkan skema ke Neon **sebelum** deploy pertama, dari mesin lokal:
   ```bash
   pnpm db:migrate && pnpm db:seed
   ```
   (atau `pnpm db:push` untuk mendorong schema langsung tanpa file migrasi).
5. **Deploy.** Koneksi memakai driver HTTP `@neondatabase/serverless`, kompatibel dengan serverless/edge Vercel.

---

## Perintah penting

| Perintah | Fungsi |
|---|---|
| `pnpm dev` | Jalankan server pengembangan |
| `pnpm build` | Build produksi |
| `pnpm db:generate` | Buat file migrasi dari `lib/db/schema.ts` |
| `pnpm db:migrate` | Terapkan migrasi ke Neon |
| `pnpm db:push` | Dorong schema langsung ke Neon |
| `pnpm db:seed` | Seed admin + tahun ajaran (Neon) |
| `pnpm db:dev-setup` | Migrasi + seed ke PGlite lokal (dev tanpa Neon) |
| `pnpm db:studio` | Drizzle Studio |

## Format import siswa (CSV/Excel)

Kolom yang dikenali (nama header fleksibel, tidak peka huruf besar/kecil): `nama`, `nisn`, `jenis_kelamin` (`L`/`P`), `kelas`. Nama `kelas` harus **sama persis** dengan kelas pada tahun ajaran aktif. Sebelum menyimpan, sistem menampilkan pratinjau dan laporan error per baris.

## Struktur folder

```
app/(auth)/login            # halaman masuk
app/(dashboard)             # shell + beranda, pengisian, cetak, siswa/[id], admin/*
lib/db/schema.ts            # skema Drizzle
lib/db/queries/             # query baca
lib/actions/                # Server Actions (mutasi, validasi Zod)
lib/validation.ts           # skema Zod
lib/domain.ts               # 5 elemen + pertanyaan pemandu
components/ui                # shadcn/ui
components/rapor/            # lembar cetak A5 + alur cetak
components/pengisian/        # layar roll-call
```
