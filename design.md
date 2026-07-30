# design.md — Rencana Redesign UI/UX Rapor Jiwa

**Untuk:** UI/UX agent yang akan mengeksekusi redesign
**Basis kode:** Next.js 15 + Tailwind v4 + shadcn/ui (varian Base UI — komponen memakai prop `render`, BUKAN `asChild`)
**Aturan tertinggi:** PRD (`PRD-rapor-jiwa.md`) tetap sumber kebenaran untuk *fungsi & cakupan*. Dokumen ini hanya mengubah *presentasi visual*. Dilarang menambah/menghapus fitur, dilarang menambah skor/angka penilaian, dilarang bank kalimat.

---

## 0. Ringkasan perubahan yang diminta

| # | Perubahan | Dari | Menjadi |
|---|---|---|---|
| 1 | Navigasi | Header + tab horizontal (`components/app-shell.tsx`) | **Sidebar kiri** (desktop) + drawer/bottom-nav (mobile) |
| 2 | Bahasa visual | "AI slop" generik (gradient, rounded berlebihan, kartu bertumpuk) | Desain **editorial-fungsional**: tenang, bergaris, disiplin tipografi |
| 3 | Lembar cetak A5 | Surat naratif berwarna soft-blue (`components/rapor/rapor-sheet.tsx`) | **Dokumen resmi lugas, monokrom, berbasis tabel** |
| 4 | Konsistensi | Pola berbeda-beda antar halaman | Satu sistem pola untuk header halaman, daftar, form, dialog, empty state |

---

## 1. Prinsip desain (wajib dipatuhi di semua keputusan)

1. **Alat kerja guru, bukan landing page.** Setiap layar dioptimalkan untuk menyelesaikan tugas cepat: kepadatan informasi wajar, aksi utama selalu terlihat, nol dekorasi tanpa fungsi.
2. **Satu warna aksen, dipakai pelit.** Warna hanya untuk: aksi utama, status, dan fokus. Konten dibiarkan hitam-putih-abu.
3. **Garis lebih dulu daripada bayangan.** Pemisahan ruang memakai border 1px dan whitespace — bukan shadow, bukan blur, bukan gradient.
4. **Tipografi adalah hierarki.** Ukuran/berat huruf yang membedakan penting–tidak penting, bukan kotak berwarna.
5. **Cetak = dokumen resmi sekolah.** Hasil cetak harus terlihat kredibel difotokopi hitam-putih, hemat tinta, dan tegas strukturnya.

### 1.1 Daftar larangan "AI slop" (hard rules)

- ❌ Gradient pada background, tombol, teks, atau kartu (hapus gradient di `app/(auth)/layout.tsx`).
- ❌ `backdrop-blur` / glassmorphism (sekarang ada di header & action bar — hapus).
- ❌ Radius besar merata (`rounded-xl/2xl` di mana-mana). Radius maksimum **8px** untuk kontainer, **6px** untuk kontrol.
- ❌ Kartu di dalam kartu; kartu untuk hal yang bukan objek (statistik tunggal tidak perlu kartu ber-border tebal + ikon berlatar bundar).
- ❌ Ikon berlatar lingkaran/kotak pastel sebagai dekorasi di setiap item daftar.
- ❌ Emoji di UI produktif (✅/❌ pada pengingat nada boleh diganti label "Contoh baik / Hindari").
- ❌ Warna status pastel bertebaran (badge -/15 opacity di semua tempat). Status cukup: teks kecil + titik warna, atau badge outline.
- ❌ Skeleton/spinner berlebihan; gunakan satu pola loading.
- ❌ Copywriting berbunga. Micro-copy tetap ramah (sesuai PRD) tapi singkat dan konkret.

### 1.2 Token desain (revisi `app/globals.css`)

Palet tetap biru-soft sesuai PRD 6.1, tapi netral diperkuat dan aksen dipersempit:

```
--background:   #F7F9FB   (abu-biru sangat muda, bukan biru)
--foreground:   #16202B
--card:         #FFFFFF
--border:       #DFE7EF   (sedikit lebih tegas dari sekarang)
--primary:      #3A7BC4   (turunkan satu langkah dari #4A90D9 — kontras AA pada putih)
--primary-fg:   #FFFFFF
--muted:        #F0F4F8
--muted-fg:     #5B7089
--success:      #2E9463   (hanya titik/teks status, bukan blok)
--warning:      #B97A1F   (idem)
--destructive:  #C24444
--radius:       8px       (base; kontrol 6px)
```

Tipografi: tetap Plus Jakarta Sans. Skala terbatas: `12 / 13 / 14 (body) / 16 / 20 / 24`. Angka tabular (`tabular-nums`) untuk semua angka progres/NISN.

Spasi: kelipatan 4; padding halaman 24px desktop / 16px mobile; jarak antarseksi 32px.

---

## 2. Perubahan #1 — Sidebar

**File terdampak:** `components/app-shell.tsx` (rombak total), `app/(dashboard)/layout.tsx` (props tetap).

### 2.1 Desktop (≥1024px)
- Sidebar **kiri, tetap (fixed), lebar 232px**, background `--card`, border-kanan 1px `--border`. Tanpa shadow.
- Struktur vertikal:
  1. **Brand** (atas): logo sekolah (atau monogram "RJ" kotak 32px), nama "Rapor Jiwa" 14px semibold, nama sekolah 12px muted di bawahnya. Tanpa ikon hati dekoratif.
  2. **Navigasi** (menu sesuai role, sama seperti sekarang: wali = Beranda/Pengisian/Cetak; admin = Beranda/Kelas/Siswa/Guru/Pengaturan). Item: tinggi 36px, ikon 16px + label 14px, radius 6px. State aktif: background `--muted` + teks `--primary` + **indikator garis vertikal 2px** di tepi kiri item. Hover: background `--muted` 60%.
  3. **Spacer** (flex-1).
  4. **Blok akun** (bawah, dipisah border-top): avatar inisial 28px persegi radius 6px, nama 13px + peran 12px muted, tombol ikon **Keluar** (LogOut 16px) di kanan — *langsung terlihat, bukan tersembunyi di dropdown*. Konfirmasi tidak perlu; klik = logout (pertahankan pola `onClick` + Server Action + spinner yang sudah ada).
- Konten utama: `margin-left: 232px`, lebar konten maksimum **880px**, rata kiri (bukan center-mewah).

### 2.2 Mobile (<1024px)
- **Top bar** tipis 52px: tombol hamburger (kiri), judul halaman aktif (tengah/kiri), avatar (kanan, menuju blok akun).
- Hamburger membuka **Sheet kiri** berisi sidebar yang sama persis (satu komponen, dua penyajian — jangan duplikat markup).
- Tombol Keluar tetap terlihat di footer sheet.
- Halaman `/pengisian` di mobile: top bar boleh auto-hide saat scroll ke bawah (opsional; jangan korbankan kesederhanaan).
- `data-app-chrome` dipertahankan pada sidebar/topbar agar tetap tersembunyi saat cetak.

### 2.3 Yang dihapus
- Dropdown menu akun di header (sumber bug sebelumnya). Blok akun sidebar menggantikannya.
- Tab horizontal di bawah header.

---

## 3. Perubahan #2 — Bahasa visual per halaman

Terapkan pola seragam berikut, lalu sapu setiap halaman.

### 3.1 Pola global
- **PageHeader** (`components/page-header.tsx`): judul 20px semibold + deskripsi 13px muted + slot aksi kanan. Tambahkan `border-b` + padding-bottom sebagai pemisah standar seksi atas. Semua halaman WAJIB memakainya — tanpa variasi lokal.
- **Daftar data (admin):** ganti kartu-per-item menjadi **tabel** (`components/ui/table.tsx`) di desktop: kolom jelas, baris 44px, aksi baris berupa ikon-ikon kecil di kolom terakhir (bukan dropdown "⋮" bila aksinya ≤3). Di mobile tabel boleh runtuh menjadi baris dua-tingkat sederhana (tetap satu garis pemisah, bukan kartu).
- **Form dalam Dialog:** lebar 420px, field vertikal, label 13px, input tinggi 40px radius 6px. Footer: tombol sekunder "Batal" + primer di kanan. Konsisten di guru/kelas/siswa.
- **Empty state:** satu pola — ikon 20px muted (tanpa latar), 1 kalimat 14px, 1 aksi. Tanpa ilustrasi, tanpa kotak dashed besar.
- **Status:** `belum` = titik abu ○, `draf` = titik amber ●, `final` = titik hijau ● + label teks. Sama persis di dashboard, pengisian, dan cetak.
- **Toast:** tetap Sonner, posisi top-center, tanpa richColors (default netral).

### 3.2 Halaman spesifik
- **/login:** kartu putih border 1px di atas background polos `--background` (hapus gradient). Logo sekolah bila ada; fallback monogram "RJ" — bukan ikon hati.
- **/dashboard (wali):** satu blok ringkasan per kelas: baris judul (nama kelas + "9/16 final" tabular), progress bar tipis 4px penuh-lebar, tombol "Lanjutkan pengisian", lalu **daftar nama belum-final sebagai teks berkolom** (bukan chip berbatas). 
- **/dashboard (admin):** tabel progres: Kelas | Wali | Progres (bar mini 4px + angka) | Status. Ringkasan total cukup satu baris teks besar di atas tabel, bukan kartu.
- **/pengisian:** pertahankan struktur roll-call (ini sudah benar secara UX). Perubahan hanya kulit: kartu elemen → seksi ber-border-top; chip pemilih elemen → toggle persegi radius 6px dengan checkbox visual; hilangkan sticky bar blur (ganti sticky bar solid putih border-top); counter karakter tetap. Sidebar daftar siswa (desktop) menyatu dengan bahasa sidebar utama.
- **/cetak:** panel pilihan siswa memakai tabel ringkas ber-checkbox; pratinjau lembar tetap di bawah.
- **/siswa/[id]:** timeline tetap, tapi marker = titik 8px + garis 1px; konten entri tanpa kartu (border-left saja).

---

## 4. Perubahan #3 — Lembar cetak A5 lugas (rombak `components/rapor/rapor-sheet.tsx`)

> ⚠️ **Catatan deviasi PRD:** PRD 7.5 meminta "narasi, bukan tabel". Keputusan produk terbaru (pemilik produk, dokumen ini) menggantinya menjadi **format tabel lugas monokrom**. Yang TIDAK berubah: isi tetap kalimat utuh tulisan guru (bukan skor/angka/rating), momen spesifik tetap ditonjolkan, penutup hangat tetap ada. Jadi "tabel berisi narasi", bukan tabel nilai.

> ⚠️ **Revisi lanjutan (pemilik produk):** dua ketentuan di §4.2 di bawah sudah tidak berlaku — (1) logo kop **tidak lagi digrayscale**, tampil warna asli; (2) ruang tanda tangan diperbesar dari 48px menjadi **72px** agar cukup untuk tanda tangan fisik. Selebihnya (monokrom teks/tabel) tetap berlaku.

### 4.1 Spesifikasi visual
- **Monokrom total:** hanya `#000/#333/#666` + garis `#999`. Tanpa blok berwarna, tanpa biru. Aman fotokopi. **Kecuali logo kop — tampil warna asli (lihat revisi di atas).**
- **Font cetak:** tetap font sistem/serif-netral ukuran 10–11pt; nama siswa 14pt bold.
- `@page { size: A5 portrait; margin: 12mm; }` dipertahankan; satu siswa per halaman (`break-after: page`).

### 4.2 Struktur halaman (atas → bawah)
1. **Kop:** logo kiri (bila ada, grayscale) — nama sekolah UPPERCASE bold 12pt + alamat 8pt — garis ganda (double rule) di bawah kop. Kanan: tidak ada; judul dipusatkan setelah kop:
   `RAPOR JIWA — CATATAN PERHATIAN BULANAN` (10pt, letter-spacing), di bawahnya `Bulan {Nama Bulan} {Tahun}` 9pt.
2. **Identitas** (tabel tanpa border, 2 kolom label–isi, 9pt):
   `Nama : {siswa}` / `Kelas : {kelas}` / `NISN : {nisn|−}` / `Wali Kelas : {wali}`
3. **Tabel catatan** (border 1px penuh, header abu muda `#EEE`):

   | No | Aspek Perhatian | Catatan Wali Kelas |
   |---|---|---|
   | 1 | Sikap & Karakter | {teks_positif} {teks_dukungan?} |
   | … | … | … |

   - Hanya elemen terpilih yang ditampilkan; kolom No & Aspek `white-space: nowrap`-aman; kolom Catatan mengisi sisa lebar; padding sel 6px; vertical-align top.
4. **Momen spesifik bulan ini:** baris tabel terakhir dengan label sel kiri **"Momen bulan ini"** merentang gaya sama — ATAU blok terpisah ber-border 1px dengan judul kecil bold; teks momen *italic*. Pilih satu, konsisten. Tanpa latar warna.
5. **Penutup:** satu kalimat tetap 9pt: *"Terima kasih sudah menjadi bagian dari kelas kami bulan ini."*
6. **Tanda tangan** (tabel 2 kolom tanpa border): kiri "Mengetahui, Kepala Sekolah" + nama + NIP; kanan "{Kota}, {tanggal}" + "Wali Kelas" + nama. Ruang ttd 48px.

### 4.3 Pratinjau di layar
- `.rapor-sheet` di layar: kertas putih border 1px `--border` (tanpa shadow besar), background area pratinjau `--muted`.
- Hapus kelas `.rapor-momen` berwarna & `print-color-adjust` yang tidak lagi diperlukan (tak ada blok warna).

---

## 5. Konsistensi — checklist penerimaan

Agent wajib memverifikasi semua ini sebelum selesai:

- [ ] Semua halaman memakai `PageHeader` yang sama; tidak ada judul halaman gaya lain.
- [ ] Tidak tersisa: gradient, `backdrop-blur`, `rounded-2xl`+, ikon berlatar pastel dekoratif, badge pastel `-/15`.
- [ ] Radius: kontainer 8px, kontrol 6px — diaudit via grep `rounded-`.
- [ ] Satu pola status (titik+label) dipakai di dashboard, pengisian (sidebar & sheet), dan cetak.
- [ ] Sidebar: aktif-state benar di semua route (`/admin/*`, `/pengisian`, dst.), tombol Keluar terlihat & berfungsi (desktop + mobile sheet).
- [ ] Semua daftar admin (kelas/siswa/guru) memakai pola tabel yang sama, dialognya memakai pola form yang sama.
- [ ] Cetak: 1 siswa = 1 halaman A5; monokrom; tabel tidak terpotong antarkolom; nama panjang & catatan panjang tidak merusak layout (uji dengan teks 500+ karakter); chrome aplikasi tidak ikut tercetak.
- [ ] Uji viewport 390px untuk SEMUA halaman (PRD kriteria #8): tidak ada scroll horizontal, target sentuh ≥44px.
- [ ] `pnpm build` lolos tanpa error TypeScript.
- [ ] Fungsi tidak berubah: auto-save draft, validasi final, import CSV, progres — hanya kulit.

---

## 6. Urutan pengerjaan yang disarankan

1. **Token & globals** — revisi `app/globals.css` (warna, radius, hapus util yang tak dipakai).
2. **Sidebar + shell** — rombak `app-shell.tsx` (desktop fixed + mobile sheet + blok akun/logout).
3. **Pola bersama** — `page-header.tsx`, pola tabel-daftar, pola dialog-form, pola status-dot, empty state.
4. **Sapu halaman** — login → dashboard (2 role) → admin (kelas/siswa/guru/pengaturan) → pengisian → siswa/[id].
5. **Cetak** — rombak `rapor-sheet.tsx` + `cetak-client.tsx` + CSS print.
6. **Audit checklist §5** + `pnpm build`.

Setiap langkah: jalankan build; jangan lanjut bila merah.

---

## 7. Catatan teknis untuk agent

- Komponen shadcn di proyek ini adalah **varian Base UI**: composition memakai prop `render={<.../>}`, **bukan** `asChild`. `DropdownMenuLabel` (GroupLabel) crash bila di luar `Menu.Group` — insiden ini sudah pernah terjadi; hindari, atau bungkus dengan Group.
- Logout: pertahankan pola `useTransition` + server action `keluar()` yang ada di `app-shell.tsx`.
- Kelas print helper yang sudah ada: `[data-app-chrome]`, `.cetak-chrome`, `.cetak-area`, `.rapor-sheet` — pertahankan nama-nama ini agar CSS print tetap bekerja.
- Jangan menyentuh: skema DB, server actions, queries, validasi Zod, routing.
- Semua teks UI tetap Bahasa Indonesia yang ramah-suportif (PRD kriteria #10).
