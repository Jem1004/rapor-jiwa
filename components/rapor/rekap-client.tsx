"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Printer,
  CheckSquare,
  Square,
  BookOpen,
  Eye,
  Search,
} from "lucide-react";

import { RekapSheet, type RekapSheetData, type RekapBulan } from "./rekap-sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export type RekapSiswa = {
  siswaId: string;
  nama: string;
  nisn: string | null;
  bulanFinal: RekapBulan[];
};

export type RekapKop = Omit<
  RekapSheetData,
  "siswaNama" | "kelasNama" | "nisn" | "bulanFinal"
>;

export function RekapClient({
  kop,
  kelasNama,
  daftar,
  kelasId,
  semester,
  opsiKelas,
}: {
  kop: RekapKop;
  kelasNama: string;
  daftar: RekapSiswa[];
  kelasId: string;
  semester: 1 | 2;
  opsiKelas: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [dipilih, setDipilih] = useState<Set<string>>(
    () => new Set(daftar.map((s) => s.siswaId))
  );
  const [cetakSiswaId, setCetakSiswaId] = useState<string | null>(null);
  const [previewSiswa, setPreviewSiswa] = useState<RekapSiswa | null>(null);
  const [q, setQ] = useState("");

  function go(next: { kelas?: string; semester?: number }) {
    const params = new URLSearchParams();
    params.set("kelas", next.kelas ?? kelasId);
    params.set("semester", String(next.semester ?? semester));
    router.push(`/rekap?${params.toString()}`);
  }

  const terfilter = useMemo(() => {
    const key = q.trim().toLowerCase();
    if (!key) return daftar;
    return daftar.filter((s) => s.nama.toLowerCase().includes(key));
  }, [daftar, q]);

  const terpilih = useMemo(
    () => daftar.filter((s) => dipilih.has(s.siswaId)),
    [daftar, dipilih]
  );

  const semuaTerpilih =
    terfilter.length > 0 && terfilter.every((s) => dipilih.has(s.siswaId));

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
      const ids = terfilter.map((s) => s.siswaId);
      const all = ids.every((id) => next.has(id));
      ids.forEach((id) => (all ? next.delete(id) : next.add(id)));
      return next;
    });
  }

  function cetak() {
    if (terpilih.length === 0) return;
    setTimeout(() => window.print(), 100);
  }

  function cetakSatu(id: string) {
    setCetakSiswaId(id);
    setTimeout(() => {
      window.print();
      setCetakSiswaId(null);
    }, 120);
  }

  return (
    <>
      <style>{`
        .rapor-preview-card {
          box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1);
          border: 1px solid #e2e8f0; background: #fff;
          transform-origin: top center; zoom: 0.72;
        }
        @media (max-width: 640px){ .rapor-preview-card{ zoom:0.42; } }
        @media (min-width:641px) and (max-width:1024px){ .rapor-preview-card{ zoom:0.62; } }
      `}</style>

      <div className="cetak-chrome mb-6 grid gap-3">
        <Card className="border border-border/40 shadow-sm rounded-xl bg-card overflow-hidden">
          <CardContent className="p-0">
            <div className="p-4 border-b border-border/40 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
              <div className="flex flex-wrap items-center gap-2">
                {opsiKelas.length > 1 ? (
                  <Select
                    value={kelasId}
                    onValueChange={(v) => go({ kelas: String(v) })}
                  >
                    <SelectTrigger className="h-10 w-auto min-w-[9rem] text-xs">
                      <SelectValue>{kelasNama}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {opsiKelas.map((k) => (
                        <SelectItem key={k.value} value={k.value}>
                          {k.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : null}
                <Select
                  value={String(semester)}
                  onValueChange={(v) => go({ semester: Number(v) })}
                >
                  <SelectTrigger className="h-10 w-auto min-w-[10rem] text-xs">
                    <SelectValue>
                      {semester === 1
                        ? "Semester Ganjil"
                        : "Semester Genap"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Semester Ganjil</SelectItem>
                    <SelectItem value="2">Semester Genap</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari nama siswa…"
                  className="h-10 pl-8.5 rounded-full border-slate-200 bg-card text-xs w-full"
                />
              </div>
            </div>

            <div className="overflow-auto max-h-[450px]">
              {terfilter.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Belum ada siswa dengan rapor final di semester ini.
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
                      <TableHead>Bulan Final</TableHead>
                      <TableHead className="text-right px-4 w-[200px]">
                        Aksi
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {terfilter.map((s) => {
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
                          <TableCell className="text-muted-foreground text-xs">
                            {s.nisn ?? "—"}
                          </TableCell>
                          <TableCell>
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                              {s.bulanFinal.length} bulan
                            </span>
                          </TableCell>
                          <TableCell className="text-right px-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPreviewSiswa(s)}
                                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 border-slate-200 cursor-pointer"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                Preview
                              </Button>
                              <Button
                                variant="default"
                                size="sm"
                                onClick={() => cetakSatu(s.siswaId)}
                                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 border-slate-200 cursor-pointer"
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
            Rekap satu semester per siswa. Satu siswa = satu dokumen.
          </p>
          <Button
            size="default"
            variant="default"
            onClick={cetak}
            disabled={terpilih.length === 0}
            className="h-10 text-xs font-bold cursor-pointer"
          >
            <Printer className="h-4 w-4 mr-1" />
            Cetak / Download {terpilih.length} Rekap
          </Button>
        </div>
      </div>

      {/* Pratinjau */}
      <Sheet
        open={!!previewSiswa}
        onOpenChange={(v) => !v && setPreviewSiswa(null)}
      >
        <SheetContent
          side="right"
          className="!sm:max-w-[680px] !max-w-full w-full p-0 flex flex-col h-full bg-slate-50 border-l border-slate-100"
        >
          <SheetHeader className="p-4 bg-white border-b border-slate-100 flex-row items-center justify-between">
            <div>
              <SheetTitle className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                Pratinjau Rekap Semester
              </SheetTitle>
              <SheetDescription className="text-[11px] text-slate-400">
                {previewSiswa?.nama} · {previewSiswa?.bulanFinal.length} bulan
              </SheetDescription>
            </div>
          </SheetHeader>
          <div className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start">
            {previewSiswa && (
              <div className="rapor-preview-card">
                <RekapSheet
                  data={{
                    ...kop,
                    kelasNama,
                    siswaNama: previewSiswa.nama,
                    nisn: previewSiswa.nisn,
                    bulanFinal: previewSiswa.bulanFinal,
                  }}
                />
              </div>
            )}
          </div>
          <SheetFooter className="p-4 bg-white border-t border-slate-100 flex-row items-center justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPreviewSiswa(null)}
              className="h-10 text-xs font-semibold px-4 cursor-pointer"
            >
              Tutup
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => previewSiswa && cetakSatu(previewSiswa.siswaId)}
              className="h-10 text-xs font-bold px-5 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Cetak / Download PDF
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Area cetak */}
      <div className="hidden print:block print:bg-white print:p-0">
        {(cetakSiswaId
          ? daftar.filter((s) => s.siswaId === cetakSiswaId)
          : terpilih
        ).map((s) => (
          <RekapSheet
            key={s.siswaId}
            data={{
              ...kop,
              kelasNama,
              siswaNama: s.nama,
              nisn: s.nisn,
              bulanFinal: s.bulanFinal,
            }}
          />
        ))}
      </div>
    </>
  );
}
