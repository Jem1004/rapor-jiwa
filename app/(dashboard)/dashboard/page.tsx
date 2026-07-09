import Link from "next/link";
import { ArrowRight, PenLine, FileText, CheckCircle2, AlertCircle, CircleDashed, Eye } from "lucide-react";
import { and, asc, eq } from "drizzle-orm";

import { db } from "@/lib/db";
import { kelas, siswa } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { progresPerKelas } from "@/lib/db/queries/stats";
import { getEntriKelasPeriode } from "@/lib/db/queries/rapor";
import { periodeBerjalan, labelPeriode } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { PeriodeControls } from "@/components/pengisian/periode-controls";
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

function pct(final: number, total: number) {
  return total === 0 ? 0 : Math.round((final / total) * 100);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string; tahun?: string }>;
}) {
  const user = await requireUser();
  const tahun = await getTahunAktif();
  const sp = await searchParams;
  const now = periodeBerjalan();
  const bulan = Math.min(Math.max(Number(sp.bulan) || now.bulan, 1), 12);
  const tahunNum = Number(sp.tahun) || now.tahun;

  const periodeControl = (
    <PeriodeControls
      kelasId=""
      bulan={bulan}
      tahun={tahunNum}
      opsiKelas={[]}
      basePath="/dashboard"
    />
  );

  if (!tahun) {
    return (
      <div>
        <PageHeader title={`Halo, ${user.nama}`} />
        <Card className="border-border shadow-sm rounded-xl">
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Belum ada tahun ajaran aktif.
            {user.role === "admin"
              ? " Buat & aktifkan di menu Pengaturan."
              : " Hubungi admin sekolah."}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---------------- Admin Dashboard ----------------
  if (user.role === "admin") {
    const progres = await progresPerKelas(bulan, tahunNum);
    const totalSiswa = progres.reduce((a, k) => a + k.total, 0);
    const totalFinal = progres.reduce((a, k) => a + k.final, 0);

    return (
      <div>
        <PageHeader
          title="Beranda"
          description={`Progres pengisian · ${labelPeriode(bulan, tahunNum)}`}
          action={periodeControl}
        />

        {/* Ringkasan total berbentuk kartu metrics grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 mt-4">
          <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Total Siswa
              </span>
              <span className="text-3xl font-extrabold text-slate-800 tabular-nums mt-1.5 block">
                {totalSiswa}
              </span>
            </CardContent>
          </Card>
          
          <Card className="bg-[#B2F042] border-none shadow-sm rounded-xl">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-[#111827]/60 uppercase tracking-wider">
                Siswa Final
              </span>
              <div className="flex items-baseline justify-between mt-1.5">
                <span className="text-3xl font-extrabold text-[#111827] tabular-nums block">
                  {totalFinal}
                </span>
                <span className="text-xs font-bold text-[#111827]/70 bg-white/45 px-2 py-0.5 rounded-full">
                  {pct(totalFinal, totalSiswa)}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Belum Final
              </span>
              <span className="text-3xl font-extrabold text-slate-800 tabular-nums mt-1.5 block">
                {totalSiswa - totalFinal}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Progress bar tipis di bawah deck kartu */}
        <div className="w-full bg-slate-200 rounded-full overflow-hidden h-[6px] mb-6">
          <div
            className="bg-[#B2F042] h-full transition-all"
            style={{ width: `${pct(totalFinal, totalSiswa)}%` }}
          />
        </div>

        {progres.length === 0 ? (
          <Card className="border border-border/40 shadow-sm rounded-xl">
            <CardContent className="py-12 text-center text-sm text-slate-500">
              Belum ada kelas. Tambahkan kelas di menu Kelas.
            </CardContent>
          </Card>
        ) : (
          <div className="border border-border/40 rounded-xl bg-card overflow-hidden shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Kelas</TableHead>
                  <TableHead>Wali Kelas</TableHead>
                  <TableHead className="w-[200px]">Progres</TableHead>
                  <TableHead className="text-right px-4">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {progres.map((k) => {
                  const percentage = pct(k.final, k.total);
                  const isComplete = k.total > 0 && k.final === k.total;
                  const isProgress = k.final > 0 && k.final < k.total;
                  return (
                    <TableRow key={k.kelasId} className="h-14">
                      <TableCell className="font-extrabold text-slate-800 px-4 text-[13.5px]">
                        {k.kelasNama}
                      </TableCell>
                      <TableCell className="text-slate-500 text-xs font-medium">
                        {k.waliNama ?? "Belum ada wali"}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-slate-100 rounded-full overflow-hidden h-[5px]">
                            <div
                              className="bg-slate-800 h-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-550 tabular-nums min-w-[32px] text-right">
                            {percentage}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-4">
                        {isComplete ? (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5">
                            ● Final
                          </span>
                        ) : isProgress ? (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100 rounded-full px-2.5 py-0.5">
                            ● Draf
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-full px-2.5 py-0.5">
                            ○ Belum
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    );
  }

  // ---------------- Wali Kelas (Guru) Dashboard ----------------
  const kelasWali = await db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(and(eq(kelas.tahunAjaranId, tahun.id), eq(kelas.waliKelasId, user.id)))
    .orderBy(asc(kelas.nama));

  const waliClassesData = [];
  for (const k of kelasWali) {
    const [siswaRows, entriMap] = await Promise.all([
      db
        .select({ id: siswa.id, nama: siswa.nama, nisn: siswa.nisn })
        .from(siswa)
        .where(and(eq(siswa.kelasId, k.id), eq(siswa.aktif, true)))
        .orderBy(asc(siswa.nama)),
      getEntriKelasPeriode(k.id, bulan, tahunNum),
    ]);

    let finalCount = 0;
    let draftCount = 0;
    let belumCount = 0;

    const siswaDataList = siswaRows.map((s) => {
      const e = entriMap.get(s.id);
      let status: "final" | "draft" | "belum" = "belum";
      let totalElemen = 0;
      let momenSnippet = "";

      if (e) {
        status = e.status;
        totalElemen = Array.isArray(e.items) ? e.items.length : 0;
        momenSnippet = e.momenSpesifik || "";
      }

      if (status === "final") finalCount++;
      else if (status === "draft") draftCount++;
      else belumCount++;

      return {
        id: s.id,
        nama: s.nama,
        nisn: s.nisn,
        status,
        totalElemen,
        momenSnippet,
      };
    });

    waliClassesData.push({
      kelasId: k.id,
      kelasNama: k.nama,
      total: siswaRows.length,
      final: finalCount,
      draft: draftCount,
      belum: belumCount,
      siswa: siswaDataList,
    });
  }

  let totalSiswaWali = 0;
  let totalFinalWali = 0;
  let totalDraftWali = 0;
  let totalBelumWali = 0;

  for (const k of waliClassesData) {
    totalSiswaWali += k.total;
    totalFinalWali += k.final;
    totalDraftWali += k.draft;
    totalBelumWali += k.belum;
  }

  return (
    <div>
      <PageHeader
        title={`Halo, ${user.nama}`}
        description={`Wali Kelas · ${labelPeriode(bulan, tahunNum)}`}
        action={periodeControl}
      />

      {waliClassesData.length === 0 ? (
        <Card className="border border-border/40 shadow-sm rounded-xl mt-4 bg-card">
          <CardContent className="py-16 text-center text-sm text-slate-500">
            Anda belum ditetapkan sebagai wali kelas pada tahun ajaran ini.
          </CardContent>
        </Card>
      ) : (
        <div className="mt-4 grid gap-5">
          {/* Deck Kartu Ringkasan Progres Guru */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
              <CardContent className="p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Total Siswa
                </span>
                <span className="text-2xl font-extrabold text-slate-800 mt-1 tabular-nums block">
                  {totalSiswaWali}
                </span>
              </CardContent>
            </Card>

            <Card className="bg-[#B2F042] border-none shadow-sm rounded-xl">
              <CardContent className="p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-[#111827]/60 uppercase tracking-wider">
                  Rapor Final
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-2xl font-extrabold text-[#111827] tabular-nums block">
                    {totalFinalWali}
                  </span>
                  <span className="text-[10px] font-bold text-[#111827]/70 bg-white/45 px-1.5 py-0.5 rounded-full">
                    {pct(totalFinalWali, totalSiswaWali)}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
              <CardContent className="p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Rapor Draf
                </span>
                <span className="text-2xl font-extrabold text-slate-800 mt-1 tabular-nums block">
                  {totalDraftWali}
                </span>
              </CardContent>
            </Card>

            <Card className="border border-border/40 shadow-sm rounded-xl bg-card">
              <CardContent className="p-4 flex flex-col justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Belum Diisi
                </span>
                <span className="text-2xl font-extrabold text-slate-800 mt-1 tabular-nums block text-slate-600">
                  {totalBelumWali}
                </span>
              </CardContent>
            </Card>
          </div>

          {/* Progress bar visual */}
          <div className="w-full bg-slate-200 rounded-full overflow-hidden h-[6px]">
            <div
              className="bg-[#B2F042] h-full transition-all"
              style={{ width: `${pct(totalFinalWali, totalSiswaWali)}%` }}
            />
          </div>

          {/* List Kelas & Siswa detail */}
          {waliClassesData.map((k) => (
            <Card key={k.kelasId} className="border border-border/40 shadow-sm rounded-xl bg-card overflow-hidden">
              <CardContent className="p-0">
                {/* Header Kelas */}
                <div className="p-4 border-b border-border/40 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Kelas {k.kelasNama}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Progres: <strong className="text-slate-700">{k.final} / {k.total} final</strong> ({pct(k.final, k.total)}% selesai)
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="lime"
                    nativeButton={false}
                    render={
                      <Link
                        href={`/pengisian?kelas=${k.kelasId}&bulan=${bulan}&tahun=${tahunNum}`}
                      />
                    }
                    className="h-10 text-xs font-bold cursor-pointer"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    {k.final === 0 ? "Mulai Pengisian" : "Lanjutkan Pengisian"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Tabel Siswa Aktif */}
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px] text-center px-4">No</TableHead>
                        <TableHead className="px-4">Nama Siswa</TableHead>
                        <TableHead>Status Pengisian</TableHead>
                        <TableHead>Aspek Dinilai</TableHead>
                        <TableHead className="max-w-[280px]">Catatan Momen</TableHead>
                        <TableHead className="text-right px-4 w-[140px]">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {k.siswa.map((s, idx) => {
                        return (
                          <TableRow key={s.id} className="h-14 hover:bg-slate-50/30">
                            <TableCell className="text-center text-xs text-slate-450 font-medium px-4">
                              {idx + 1}
                            </TableCell>
                            <TableCell className="px-4">
                              <span className="font-extrabold text-slate-850 block text-[13.5px] leading-tight">
                                {s.nama}
                              </span>
                              <span className="text-[10px] text-slate-400 mt-0.5 block font-medium">
                                NISN: {s.nisn ?? "—"}
                              </span>
                            </TableCell>
                            <TableCell>
                              {s.status === "final" ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100/50 rounded-full px-2.5 py-0.5">
                                  <CheckCircle2 className="h-3 w-3" /> Final
                                </span>
                              ) : s.status === "draft" ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-100/50 rounded-full px-2.5 py-0.5">
                                  <AlertCircle className="h-3 w-3" /> Draf
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200/50 rounded-full px-2.5 py-0.5">
                                  <CircleDashed className="h-3 w-3" /> Belum Diisi
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-xs font-bold text-slate-700 tabular-nums">
                              {s.totalElemen > 0 ? `${s.totalElemen} Aspek` : "—"}
                            </TableCell>
                            <TableCell className="max-w-[280px]">
                              {s.momenSnippet ? (
                                <p
                                  className="text-[11px] text-slate-500 font-medium italic truncate"
                                  title={s.momenSnippet}
                                >
                                  &ldquo;{s.momenSnippet}&rdquo;
                                </p>
                              ) : (
                                <span className="text-slate-400 text-xs">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right px-4">
                              <Button
                                variant="outline"
                                size="sm"
                                nativeButton={false}
                                render={
                                  <Link
                                    href={`/pengisian?kelas=${k.kelasId}&bulan=${bulan}&tahun=${tahunNum}&siswa=${s.id}`}
                                  />
                                }
                                className="h-9 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1 border-slate-200 hover:bg-slate-50/50 hover:text-slate-800 transition-all cursor-pointer"
                              >
                                {s.status === "final" ? (
                                  <>
                                    <Eye className="h-3.5 w-3.5" />
                                    Edit
                                  </>
                                ) : (
                                  <>
                                    <PenLine className="h-3.5 w-3.5" />
                                    Isi
                                  </>
                                )}
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
