"use client";

import { useMemo, useState, useTransition } from "react";
import { Printer, CheckSquare, Square, FileText, Eye, Search, AlertCircle } from "lucide-react";

import { tandaiDicetak } from "@/lib/actions/rapor";
import { RaporSheet, type SheetData, type SheetItem } from "./rapor-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";

export type FinalSiswa = {
  siswaId: string;
  nama: string;
  nisn: string | null;
  items: SheetItem[];
  momen: string;
  sudahDicetak: boolean;
};

export type KopData = Omit<
  SheetData,
  "siswaNama" | "kelasNama" | "nisn" | "items" | "momen"
>;

export function CetakClient({
  kop,
  kelasNama,
  finalSiswa,
  bulan,
  tahun,
}: {
  kop: KopData;
  kelasNama: string;
  finalSiswa: FinalSiswa[];
  bulan: number;
  tahun: number;
}) {
  const [dipilih, setDipilih] = useState<Set<string>>(
    () => new Set(finalSiswa.map((s) => s.siswaId))
  );
  const [cetakSiswaId, setCetakSiswaId] = useState<string | null>(null);
  const [previewSiswa, setPreviewSiswa] = useState<FinalSiswa | null>(null);
  const [q, setQ] = useState("");
  const [, startTransition] = useTransition();

  const semuaTerpilih = dipilih.size === finalSiswa.length;

  const terfilterSiswa = useMemo(() => {
    const key = q.trim().toLowerCase();
    if (!key) return finalSiswa;
    return finalSiswa.filter((s) => s.nama.toLowerCase().includes(key));
  }, [finalSiswa, q]);

  const terpilih = useMemo(
    () => finalSiswa.filter((s) => dipilih.has(s.siswaId)),
    [finalSiswa, dipilih]
  );

  const isKertasRecomendedText = (
    <div className="bg-[#EBF8CD]/85 border border-[#B2F042]/55 rounded-xl p-3.5 flex items-start gap-3 mb-1">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B2F042]/20 text-slate-800">
        <AlertCircle className="h-4.5 w-4.5" />
      </span>
      <div className="text-xs">
        <p className="font-bold text-slate-800">Rekomendasi Setelan Kertas Cetak</p>
        <p className="text-slate-650 mt-0.5 leading-relaxed">
          Dokumen Rapor Jiwa telah didesain khusus agar presisi saat dicetak menggunakan kertas ukuran <strong>A4</strong> atau <strong>F4/Folio</strong>. 
          Pastikan Anda memilih ukuran kertas <strong>A4</strong> atau <strong>F4/Folio</strong> pada dialog cetak browser Anda untuk hasil tata letak tanda tangan dan tabel terbaik.
        </p>
      </div>
    </div>
  );

  function toggle(id: string) {
    setDipilih((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSemua() {
    setDipilih((prev) => {
      const next = new Set(prev);
      const visibleIds = terfilterSiswa.map((s) => s.siswaId);
      const allVisibleSelected = visibleIds.every((id) => next.has(id));
      if (allVisibleSelected) {
        visibleIds.forEach((id) => next.delete(id));
      } else {
        visibleIds.forEach((id) => next.add(id));
      }
      return next;
    });
  }

  function cetak() {
    if (terpilih.length === 0) return;
    const ids = terpilih.map((s) => s.siswaId);
    startTransition(async () => {
      await tandaiDicetak(ids, bulan, tahun);
    });
    // Beri jeda singkat agar layout pratinjau stabil sebelum dialog cetak.
    setTimeout(() => window.print(), 100);
  }

  function cetakSatu(siswaId: string) {
    setCetakSiswaId(siswaId);
    startTransition(async () => {
      await tandaiDicetak([siswaId], bulan, tahun);
    });
    setTimeout(() => {
      window.print();
      setCetakSiswaId(null);
    }, 150);
  }

  if (finalSiswa.length === 0) {
    return (
      <Card className="cetak-chrome border border-border/40 shadow-sm rounded-lg bg-card">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
            <FileText className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-foreground">
            Belum ada rapor final
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Hanya entri berstatus final yang bisa dicetak. Selesaikan pengisian
            dan tandai final terlebih dahulu.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* CSS Viewport & Scale A4 yang diselaraskan agar pas tanpa space kosong di kanan kiri */}
      <style>{`
        .rapor-preview-viewport {
          position: relative;
          overflow: hidden;
          background: #ffffff;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05);
          border: 1px solid #e2e8f0;
          width: 290px;
          height: 410px;
        }
        .rapor-preview-viewport .rapor-sheet {
          transform: scale(0.365);
          transform-origin: top left;
          width: 210mm !important;
          min-height: 297mm !important;
          margin: 0 !important;
          border: none !important;
          box-shadow: none !important;
        }

        @media (min-width: 820px) {
          .rapor-preview-viewport {
            width: 794px; /* Lebar A4 asli di layar pada 96 DPI */
            height: 1123px; /* Tinggi A4 asli di layar pada 96 DPI */
            border: none;
            border-radius: 0;
            box-shadow: none;
          }
          .rapor-preview-viewport .rapor-sheet {
            transform: none;
            width: 210mm !important;
            min-height: 297mm !important;
          }
        }
      `}</style>

      {/* Panel pemilihan — tidak ikut tercetak */}
      <div className="cetak-chrome mb-6 grid gap-3">
        {isKertasRecomendedText}

        <Card className="border border-border/40 shadow-sm rounded-xl bg-card overflow-hidden">
          <CardContent className="p-0">
            <div className="p-4 border-b border-border/40 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
              <div>
                <h3 className="text-xs font-bold text-slate-800">Daftar Rapor Siswa (Status Final)</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Menampilkan rapor siswa yang siap dicetak.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 flex-1 max-w-md justify-end">
                <div className="relative w-full max-w-xs">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Cari nama siswa…"
                    className="h-10 pl-8.5 rounded-full border-slate-200 bg-card text-xs w-full"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100/80 px-2 py-0.5 rounded-full select-none shrink-0">
                  {dipilih.size} terpilih
                </span>
              </div>
            </div>

            <div className="overflow-auto max-h-[450px]">
              {terfilterSiswa.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-550">
                  Tidak ada siswa yang cocok dengan pencarian &ldquo;{q}&rdquo;
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px] text-center px-4">
                        <button
                          type="button"
                          onClick={toggleSemua}
                          className="flex items-center justify-center text-slate-400 hover:text-primary transition-colors cursor-pointer mx-auto"
                        >
                          {semuaTerpilih ? (
                            <CheckSquare className="h-4.5 w-4.5 text-accent-foreground fill-accent" />
                          ) : (
                            <Square className="h-4.5 w-4.5" />
                          )}
                        </button>
                      </TableHead>
                      <TableHead className="px-4">Nama Siswa</TableHead>
                      <TableHead>NISN</TableHead>
                      <TableHead>Status Cetak</TableHead>
                      <TableHead className="text-right px-4 w-[200px]">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {terfilterSiswa.map((s) => {
                      const aktif = dipilih.has(s.siswaId);
                      return (
                        <TableRow key={s.siswaId} className="h-14">
                          <TableCell className="text-center px-4">
                            <button
                              type="button"
                              onClick={() => toggle(s.siswaId)}
                              className="flex items-center justify-center text-slate-400 hover:text-primary transition-colors cursor-pointer mx-auto"
                            >
                              {aktif ? (
                                <CheckSquare className="h-4.5 w-4.5 text-accent-foreground fill-accent" />
                              ) : (
                                <Square className="h-4.5 w-4.5" />
                              )}
                            </button>
                          </TableCell>
                          <TableCell className="font-extrabold text-slate-800 px-4 text-[13.5px]">
                            {s.nama}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-xs">{s.nisn ?? "—"}</TableCell>
                          <TableCell>
                            {s.sudahDicetak ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                ● Pernah Dicetak
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full">
                                ○ Belum Dicetak
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPreviewSiswa(s)}
                                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 hover:bg-slate-100 hover:text-slate-900 border-slate-200 transition-all cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Preview
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => cetakSatu(s.siswaId)}
                                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 hover:bg-[#B2F042] hover:text-[#111827] hover:border-transparent transition-all border-slate-200 cursor-pointer"
                              >
                                <Printer className="h-3.5 w-3.5" />
                                Cetak / PDF
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="sticky bottom-4 flex items-center justify-between gap-3 border border-slate-100/50 bg-card/90 backdrop-blur-md p-4 rounded-xl shadow-lg z-10">
          <p className="text-xs text-muted-foreground">
            Pilih siswa dan unduh/cetak sebagai dokumen PDF.
          </p>
          <Button
            size="default"
            variant="default"
            onClick={cetak}
            disabled={terpilih.length === 0}
            className="h-10 text-xs font-bold cursor-pointer"
          >
            <Printer className="h-4 w-4 mr-1" />
            Cetak / Download {terpilih.length} PDF Rapor
          </Button>
        </div>
      </div>

      {/* Preview Sidebar (Sheet) — Menggunakan lebar 826px agar memuat lembar A4 secara utuh pada skala cetak aslinya */}
      <Sheet open={!!previewSiswa} onOpenChange={(v) => !v && setPreviewSiswa(null)}>
        <SheetContent side="right" className="!sm:max-w-[826px] !max-w-full w-full p-0 flex flex-col h-full bg-white border-l border-slate-100">
          <SheetHeader className="p-4 bg-white border-b border-slate-100 flex items-center justify-between flex-row shrink-0">
            <div>
              <SheetTitle className="text-sm font-bold text-slate-800">Pratinjau Rapor A4</SheetTitle>
              <SheetDescription className="text-[11px] text-slate-400">
                {previewSiswa?.nama} (NISN: {previewSiswa?.nisn ?? "—"})
              </SheetDescription>
            </div>
          </SheetHeader>
          
          <div className="flex-1 overflow-auto p-4 flex justify-center items-start bg-slate-50/50">
            {previewSiswa && (
              <div className="rapor-preview-viewport shrink-0">
                <RaporSheet
                  data={{
                    ...kop,
                    kelasNama,
                    siswaNama: previewSiswa.nama,
                    nisn: previewSiswa.nisn,
                    items: previewSiswa.items,
                    momen: previewSiswa.momen,
                  }}
                />
              </div>
            )}
          </div>

          <SheetFooter className="p-4 bg-white border-t border-slate-100 flex items-center justify-end shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreviewSiswa(null)}
              className="h-10 text-xs font-semibold px-6 cursor-pointer"
            >
              Tutup
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Area cetak — disembunyikan di layar (hidden), hanya tampil saat print (print:block) */}
      <div className="hidden print:block print:bg-white print:p-0">
        {cetakSiswaId ? (
          // Cetak satu siswa langsung
          (() => {
            const s = finalSiswa.find((item) => item.siswaId === cetakSiswaId);
            return s ? (
              <RaporSheet
                key={s.siswaId}
                data={{
                  ...kop,
                  kelasNama,
                  siswaNama: s.nama,
                  nisn: s.nisn,
                  items: s.items,
                  momen: s.momen,
                }}
              />
            ) : null;
          })()
        ) : terpilih.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-10">
            Tidak ada siswa yang dipilih.
          </p>
        ) : (
          terpilih.map((s) => (
            <RaporSheet
              key={s.siswaId}
              data={{
                ...kop,
                kelasNama,
                siswaNama: s.nama,
                nisn: s.nisn,
                items: s.items,
                momen: s.momen,
              }}
            />
          ))
        )}
      </div>
    </>
  );
}
