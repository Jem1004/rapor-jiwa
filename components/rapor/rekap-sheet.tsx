import type { SheetItem } from "./rapor-sheet";

export type RekapBulan = {
  bulanLabel: string; // "Juli 2026"
  items: SheetItem[];
  momen: string;
};

export type RekapSheetData = {
  namaSekolah: string;
  alamat: string | null;
  logoUrl: string | null;
  kota: string | null;
  namaKepsek: string | null;
  nipKepsek: string | null;
  waliNama: string;
  siswaNama: string;
  kelasNama: string;
  nisn: string | null;
  semesterLabel: string; // "Ganjil" / "Genap"
  tahunAjaran: string; // "2026/2027"
  tanggalCetak: string; // "6 Juli 2026"
  bulanFinal: RekapBulan[];
};

const GARIS = "……………………………………";

/**
 * Rekap Semester — menggabungkan seluruh catatan bulanan (final) satu siswa
 * dalam satu semester menjadi dokumen naratif perkembangan. Monokrom, satu
 * siswa per (satu/beberapa) halaman A4. Tetap catatan naratif — tanpa skor.
 */
export function RekapSheet({ data }: { data: RekapSheetData }) {
  const tempatTanggal = data.kota
    ? `${data.kota}, ${data.tanggalCetak}`
    : data.tanggalCetak;

  return (
    <article className="rapor-sheet text-black font-sans leading-normal select-none text-[9.5pt]">
      <div className="rapor-sheet-layout flex min-h-full flex-col justify-between">
        <div>
          {/* Kop */}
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
              REKAP RAPOR JIWA
            </h2>
            <p className="text-[10pt] text-black font-semibold uppercase mt-0.5">
              Catatan Perhatian Semester {data.semesterLabel}
            </p>
            <p className="text-[9.5pt] text-black font-medium mt-1">
              Tahun Ajaran {data.tahunAjaran}
            </p>
          </div>

          {/* Identitas */}
          <table className="w-full text-[9.5pt] text-black border-collapse border-none mb-4">
            <tbody>
              <tr className="border-none">
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Nama Siswa</span>
                  <span className="mr-2 text-black">:</span>
                  <strong className="text-[10.5pt] font-bold text-black">
                    {data.siswaNama}
                  </strong>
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
                  <span className="text-black">{data.nisn || "−"}</span>
                </td>
                <td className="w-1/2 py-0.5 border-none align-top">
                  <span className="inline-block w-24 text-black">Wali Kelas</span>
                  <span className="mr-2 text-black">:</span>
                  <span className="text-black">{data.waliNama}</span>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Isi per bulan */}
          {data.bulanFinal.length === 0 ? (
            <p className="text-[9.5pt] italic text-black text-center py-6">
              Belum ada catatan final pada semester ini.
            </p>
          ) : (
            <div className="space-y-3">
              {data.bulanFinal.map((b, i) => (
                <div
                  key={i}
                  className="rapor-month-block border border-black break-inside-avoid"
                  style={{ breakInside: "avoid" }}
                >
                  <p className="text-[9.5pt] font-bold uppercase tracking-wide text-black bg-[#eee] border-b border-black px-2.5 py-1">
                    {b.bulanLabel}
                  </p>
                  <div className="p-2.5">
                    <table className="w-full text-[9pt] text-black border-collapse">
                      <tbody>
                        {b.items.map((it, j) => (
                          <tr
                            key={j}
                            className="rapor-note-row align-top border-b border-[#ccc] last:border-b-0"
                          >
                            <td className="py-1 pr-2 font-semibold whitespace-nowrap w-[120px] align-top">
                              {it.label}
                            </td>
                            <td className="py-1 align-top leading-normal">
                              {it.positif}
                              {it.dukungan ? ` ${it.dukungan}` : ""}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {b.momen ? (
                      <p className="rapor-momen text-[8.5pt] italic text-black mt-1.5 pt-1.5 border-t border-[#ccc]">
                        <span className="font-bold not-italic">Momen: </span>
                        &ldquo;{b.momen}&rdquo;
                      </p>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Penutup */}
          <p className="text-[9.5pt] text-black my-4 text-center italic">
            &ldquo;Semoga catatan perhatian ini menjadi cermin perkembanganmu
            selama satu semester.&rdquo;
          </p>
        </div>

        {/* Tanda tangan tetap: Orang Tua — Wali Kelas — Kepala Sekolah */}
        <table className="rapor-signatures w-full text-[9.5pt] text-black border-none border-collapse mt-auto pt-2">
          <tbody>
            <tr className="border-none">
              <td className="w-1/3 py-0.5 border-none align-top text-center leading-normal">
                <p className="text-black text-[9pt]">Mengetahui,</p>
                <p className="font-bold text-black">Orang Tua / Wali Siswa</p>
                <div className="h-[72px]" />
                <p className="font-bold underline text-black">( {GARIS} )</p>
              </td>
              <td className="w-1/3 py-0.5 border-none align-top text-center leading-normal">
                <p className="text-black text-[9pt]">{tempatTanggal}</p>
                <p className="font-bold text-black">Wali Kelas</p>
                <div className="h-[72px]" />
                <p className="font-bold underline text-black">
                  ( {data.waliNama} )
                </p>
              </td>
              <td className="w-1/3 py-0.5 border-none align-top text-center leading-normal">
                <p className="text-black text-[9pt]">Mengesahkan,</p>
                <p className="font-bold text-black">Kepala Sekolah</p>
                <div className="h-[72px]" />
                <p className="font-bold underline text-black">
                  ( {data.namaKepsek || GARIS} )
                </p>
                {data.nipKepsek ? (
                  <p className="text-[8.5pt] text-black mt-0.5">
                    NIP. {data.nipKepsek}
                  </p>
                ) : null}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
