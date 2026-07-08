import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { PenLine } from "lucide-react";

import { requireUser } from "@/lib/auth-helpers";
import { getSiswa } from "@/lib/db/queries/siswa";
import { getRiwayatSiswa } from "@/lib/db/queries/rapor";
import { getElemenMap } from "@/lib/db/queries/elemen";
import { labelPeriode, periodeBerjalan } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const dynamic = "force-dynamic";

function inisial(nama: string) {
  return nama
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

export default async function SiswaTimelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const siswa = await getSiswa(id);
  if (!siswa) notFound();

  // Wali hanya boleh melihat siswa kelasnya.
  if (user.role !== "admin" && siswa.waliKelasId !== user.id) {
    redirect("/dashboard");
  }

  const [riwayatAsc, elemenMap] = await Promise.all([
    getRiwayatSiswa(id),
    getElemenMap(),
  ]);
  const riwayat = riwayatAsc.reverse();
  const now = periodeBerjalan();

  return (
    <div>
      <PageHeader
        title="Riwayat Rapor Jiwa"
        description="Jejak rekam catatan perkembangan karakter siswa dari bulan ke bulan."
        action={
          user.role !== "admin" ? (
            <Button
              className="h-10 px-5 text-xs font-bold rounded-xl cursor-pointer"
              nativeButton={false}
              render={
                <Link
                  href={`/pengisian?kelas=${siswa.kelasId}&bulan=${now.bulan}&tahun=${now.tahun}`}
                />
              }
            >
              <PenLine className="h-4 w-4 mr-1.5" />
              Isi bulan ini
            </Button>
          ) : undefined
        }
      />

      {/* Profil Siswa Card */}
      <div className="mb-6 flex items-center gap-3 bg-card border border-border/40 p-4 rounded-xl shadow-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EBF8CD] text-[#111827] font-extrabold text-sm border border-[#B2F042]/20">
          {inisial(siswa.nama)}
        </span>
        <div>
          <h2 className="font-extrabold text-slate-900 text-sm leading-tight">{siswa.nama}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {siswa.nisn ? `NISN ${siswa.nisn} · ` : ""}Kelas {siswa.kelasNama}
          </p>
        </div>
      </div>

      {riwayat.length === 0 ? (
        <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Belum ada catatan Rapor Jiwa untuk siswa ini.
          </CardContent>
        </Card>
      ) : (
        <Card className="border border-border/40 shadow-sm rounded-xl bg-card overflow-hidden">
          <div className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[180px] px-4 h-12">Periode</TableHead>
                  <TableHead className="w-[100px] h-12">Status</TableHead>
                  <TableHead className="min-w-[400px] h-12">Catatan Aspek Perhatian</TableHead>
                  <TableHead className="w-[300px] px-4 h-12">Momen yang Diingat</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riwayat.map((r) => {
                  const final = r.status === "final";
                  return (
                    <TableRow key={r.id} className="align-top hover:bg-slate-50/35">
                      <TableCell className="font-extrabold text-slate-800 text-[13.5px] py-4.5 px-4 leading-none">
                        {labelPeriode(r.bulan, r.tahun)}
                      </TableCell>
                      <TableCell className="py-4.5">
                        {final ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-success bg-success/10 px-2.5 py-0.5 rounded-full">
                            ● Final
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                            ● Draf
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="py-4.5 text-xs text-slate-700">
                        {r.items.length > 0 ? (
                          <div className="grid gap-4.5">
                            {r.items.map((it, i) => (
                              <div key={i} className="flex flex-col gap-1">
                                <span className="inline-block self-start text-[9.5px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200/45">
                                  {elemenMap[it.elemen]?.label ?? it.elemen}
                                </span>
                                <p className="text-slate-800 leading-relaxed font-normal text-[12.5px] mt-0.5">
                                  <strong className="text-slate-900 font-extrabold">{it.teksPositif}</strong>
                                  {it.teksDukungan ? ` ${it.teksDukungan}` : ""}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground italic">— Tidak ada catatan aspek</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4.5 px-4 text-xs italic text-slate-700 leading-relaxed">
                        {r.momenSpesifik ? (
                          <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 text-[12px] text-slate-650">
                            “{r.momenSpesifik}”
                          </div>
                        ) : (
                          <span className="text-muted-foreground not-italic text-[12px]">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
