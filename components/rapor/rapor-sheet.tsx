export type SheetItem = {
  label: string;
  positif: string;
  dukungan: string;
};

/** Pihak yang bisa dimunculkan di blok tanda tangan (bisa dikombinasi bebas). */
export type TtdKey = "kepsek" | "wali" | "ortu" | "siswa";

export const TTD_OPSI: { key: TtdKey; label: string }[] = [
  { key: "ortu", label: "Orang Tua/Wali" },
  { key: "siswa", label: "Siswa" },
  { key: "kepsek", label: "Kepala Sekolah" },
  { key: "wali", label: "Wali Kelas" },
];

/** Bawaan mengikuti tata letak lembar saat ini: ortu — siswa — wali. */
export const TTD_DEFAULT: TtdKey[] = ["ortu", "siswa", "wali"];

const GARIS_TTD = "……………………………………";

/**
 * Kolom tanggapan (ruang tulis-tangan) untuk komunikasi dua arah.
 * Dicetak sebagai kotak kosong berjudul agar diisi manual lalu dikembalikan.
 */
export type TanggapanKey = "ortu" | "siswa";

export const TANGGAPAN_OPSI: {
  key: TanggapanKey;
  label: string;
  judul: string;
  hint: string;
}[] = [
  {
    key: "ortu",
    label: "Catatan Orang Tua",
    judul: "Catatan / Tanggapan Orang Tua",
    hint: "Ditulis oleh orang tua/wali, lalu dikembalikan ke wali kelas.",
  },
  {
    key: "siswa",
    label: "Catatan Balasan Siswa",
    judul: "Catatan / Harapan dari Siswa",
    hint: "Ditulis oleh siswa sebagai balasan atas perhatian bulan ini.",
  },
];

export const TANGGAPAN_DEFAULT: TanggapanKey[] = [];

export type SheetData = {
  namaSekolah: string;
  alamat: string | null;
  logoUrl: string | null;
  kota: string | null;
  namaKepsek: string | null;
  nipKepsek: string | null;
  waliNama: string;
  siswaNama: string;
  kelasNama: string;
  nisn: string | null; // Added NISN
  periodeLabel: string; // "Juli 2026"
  tanggalCetak: string; // "6 Juli 2026"
  items: SheetItem[];
  momen: string;
};

/**
 * Lembar Rapor Jiwa — dokumen resmi lugas, monokrom, berbasis tabel.
 * Satu komponen = satu halaman. `ttd` menentukan pihak mana saja yang
 * muncul di blok tanda tangan (kombinasi bebas).
 */
export function RaporSheet({
  data,
  ttd = TTD_DEFAULT,
  tanggapan = TANGGAPAN_DEFAULT,
}: {
  data: SheetData;
  ttd?: TtdKey[];
  tanggapan?: TanggapanKey[];
}) {
  const tempatTanggal = data.kota
    ? `${data.kota}, ${data.tanggalCetak}`
    : data.tanggalCetak;

  const blokTanggapan = TANGGAPAN_OPSI.filter((o) => tanggapan.includes(o.key));

  // Susun blok ttd sesuai urutan TTD_OPSI (ortu — siswa — kepsek — wali).
  // "Mengetahui," melekat pada kepala sekolah; bila kepsek tidak dipilih,
  // pindah ke orang tua (kebiasaan dokumen sekolah).
  const blokTtd = TTD_OPSI.filter((o) => ttd.includes(o.key)).map((o) => {
    switch (o.key) {
      case "kepsek":
        return {
          key: o.key,
          atas: "Mengetahui,",
          peran: "Kepala Sekolah",
          nama: data.namaKepsek || GARIS_TTD,
          nip: data.nipKepsek ? `NIP. ${data.nipKepsek}` : null,
        };
      case "wali":
        return {
          key: o.key,
          atas: null,
          peran: "Wali Kelas",
          nama: data.waliNama || GARIS_TTD,
          nip: null,
        };
      case "ortu":
        return {
          key: o.key,
          atas: ttd.includes("kepsek") ? null : "Mengetahui,",
          peran: "Orang Tua / Wali Siswa",
          nama: GARIS_TTD,
          nip: null,
        };
      case "siswa":
        return {
          key: o.key,
          atas: null,
          peran: "Siswa",
          nama: data.siswaNama || GARIS_TTD,
          nip: null,
        };
    }
  });

  return (
    <article className="rapor-sheet text-black font-sans leading-normal select-none text-[9.5pt]">
      <div className="rapor-sheet-layout flex min-h-full flex-col justify-between">
        <div>
          {/* Kop Sekolah - Tradisional & Resmi (Centered) */}
          <header className="flex flex-col items-center text-center pb-2 border-b-4 border-double border-black">
            {data.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.logoUrl}
                alt=""
                className="h-12 w-12 object-contain shrink-0 mb-1"
              />
            ) : null}
            <div className="leading-tight">
              <p className="text-[13pt] font-bold uppercase text-black">
                {data.namaSekolah || "SEKOLAH"}
              </p>
              {data.alamat ? (
                <p className="text-[9.5pt] text-black mt-0.5 leading-tight">
                  {data.alamat}
                </p>
              ) : null}
            </div>
          </header>

          {/* Judul */}
          <div className="text-center my-4 leading-tight">
            <h2 className="text-[12.5pt] font-bold tracking-wider text-black uppercase">
              Rapor Jiwa
            </h2>
            <p className="text-[10pt] text-black font-semibold uppercase mt-0.5">
              Catatan Perhatian Guru Untuk Siswanya
            </p>
          </div>

          {/* Identitas Siswa - Tabel Tradisional Tanpa Border */}
          <table className="w-full text-[9.5pt] text-black border-collapse border-none mb-4">
            <tbody>
              <tr className="border-none">
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Nama Siswa</span>
                  <span className="mr-2 text-black">:</span>
                  <strong className="text-[10.5pt] font-bold text-black">{data.siswaNama}</strong>
                </td>
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Kelas</span>
                  <span className="mr-2 text-black">:</span>
                  <span className="font-bold text-black">{data.kelasNama}</span>
                </td>
              </tr>
              <tr className="border-none">
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">NISN</span>
                  <span className="mr-2 text-black">:</span>
                  <span className="text-black">{data.nisn || "—"}</span>
                </td>
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Wali Kelas</span>
                  <span className="mr-2 text-black">:</span>
                  <span className="text-black">{data.waliNama}</span>
                </td>
              </tr>
              <tr className="border-none">
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Periode</span>
                  <span className="mr-2 text-black">:</span>
                  <span className="text-black font-semibold">{data.periodeLabel}</span>
                </td>
                <td className="w-1/2 py-0.5 border-none align-top">
                  {/* Kosong */}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Tabel Catatan - Grid Kotak Tradisional Bergaris Hitam */}
          <table className="rapor-notes-table w-full text-[9.5pt] text-black border border-collapse border-black mb-4">
            <thead>
              <tr className="bg-[#EEE] border-b border-black">
                <th className="border-r border-black px-3 py-2 text-center font-bold w-[40px] text-[9.5pt]">No</th>
                <th className="border-r border-black px-3 py-2 text-left font-bold w-[180px] text-[9.5pt]">Aspek Perhatian</th>
                <th className="px-3 py-2 text-left font-bold text-[9.5pt]">Catatan Wali Kelas</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((it, idx) => (
                <tr key={idx} className="rapor-note-row border-b border-black last:border-b-0">
                  <td className="border-r border-black px-3 py-2 text-center align-top text-black">{idx + 1}</td>
                  <td className="border-r border-black px-3 py-2 text-left align-top font-bold text-black">{it.label}</td>
                  <td className="px-3 py-2 text-left align-top text-black leading-relaxed whitespace-pre-wrap">
                    <strong>{it.positif}</strong>
                    {it.dukungan ? ` ${it.dukungan}` : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Momen Spesifik - Kotak Tradisional */}
          {data.momen ? (
            <div className="rapor-momen border border-black p-3.5 mb-4 rounded-none leading-relaxed text-black bg-[#fafafa]">
              <p className="text-[9pt] font-bold uppercase tracking-wider text-black mb-0.5">
                Momen penting bulan ini:
              </p>
              <p className="text-[9.5pt] italic text-black">
                “{data.momen}”
              </p>
            </div>
          ) : null}

          {/* Penutup */}
          <p className="text-[9.5pt] text-black mb-4 text-center italic">
            &ldquo;Terima kasih sudah menjadi bagian dari kelas kami bulan ini.&rdquo;
          </p>

          {/* Kolom tanggapan (ruang tulis-tangan) — komunikasi dua arah */}
          {blokTanggapan.length > 0 ? (
            <div
              className={
                blokTanggapan.length > 1
                  ? "grid grid-cols-2 gap-3 mb-4"
                  : "mb-4"
              }
            >
              {blokTanggapan.map((t) => (
                <div key={t.key} className="border border-black">
                  <p className="text-[8.5pt] font-bold uppercase tracking-wide text-black border-b border-black px-2.5 py-1 bg-[#eee]">
                    {t.judul}
                  </p>
                  <div className="h-[64px] px-2.5" />
                  <p className="text-[7.5pt] italic text-black px-2.5 pb-1.5">
                    {t.hint}
                  </p>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* Tanda Tangan — pihak yang tampil mengikuti pilihan di halaman cetak.
            Tanggal ditempatkan di blok paling kanan (kebiasaan dokumen). */}
        {blokTtd.length > 0 ? (
          <table className="rapor-signatures w-full text-[9.5pt] text-black border-none border-collapse mt-auto pt-4">
            <tbody>
              <tr className="border-none">
                {blokTtd.map((b, i) => {
                  // Tanggal di blok paling kanan yang bukan kepsek, agar
                  // tidak menimpa "Mengetahui,"; fallback: blok terakhir.
                  let dateIdx = -1;
                  for (let j = blokTtd.length - 1; j >= 0; j--) {
                    if (blokTtd[j].key !== "kepsek") {
                      dateIdx = j;
                      break;
                    }
                  }
                  if (dateIdx === -1) dateIdx = blokTtd.length - 1;
                  const baris1 = i === dateIdx ? tempatTanggal : b.atas;
                  return (
                    <td
                      key={b.key}
                      style={{ width: `${100 / blokTtd.length}%` }}
                      className="py-0.5 border-none align-top text-center leading-normal"
                    >
                      {baris1 ? (
                        <p className="text-black text-[9pt]">{baris1}</p>
                      ) : (
                        <p className="text-transparent text-[9pt] select-none">
                          &nbsp;
                        </p>
                      )}
                      <p className="font-bold text-black">{b.peran}</p>
                      <div className="h-[72px]" />
                      <p className="font-bold underline text-black">
                        ( {b.nama} )
                      </p>
                      {b.nip ? (
                        <p className="text-[8.5pt] text-black mt-0.5">{b.nip}</p>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        ) : null}
      </div>
    </article>
  );
}
