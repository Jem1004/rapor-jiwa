import Link from "next/link";
import { ArrowRight, PenLine } from "lucide-react";

import { requireUser } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { progresPerKelas, ringkasWali } from "@/lib/db/queries/stats";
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
        <Card className="border-border">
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

  // ---------------- Admin ----------------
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
          <Card className="border-none shadow-sm rounded-lg">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Total Siswa
              </span>
              <span className="text-3xl font-extrabold text-foreground tabular-nums mt-1.5 block">
                {totalSiswa}
              </span>
            </CardContent>
          </Card>
          
          <Card className="bg-[#B2F042] border-none shadow-sm rounded-lg">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-[#111827]/60 uppercase tracking-wider">
                Siswa Final
              </span>
              <div className="flex items-baseline justify-between mt-1.5">
                <span className="text-3xl font-extrabold text-[#111827] tabular-nums block">
                  {totalFinal}
                </span>
                <span className="text-xs font-bold text-[#111827]/70 bg-white/40 px-2 py-0.5 rounded-full">
                  {pct(totalFinal, totalSiswa)}%
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-lg">
            <CardContent className="p-5 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Belum Final
              </span>
              <span className="text-3xl font-extrabold text-foreground tabular-nums mt-1.5 block">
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
          <Card className="border-border">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Belum ada kelas. Tambahkan kelas di menu Kelas.
            </CardContent>
          </Card>
        ) : (
          <div className="border border-border rounded-md bg-card overflow-hidden">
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
                    <TableRow key={k.kelasId} className="h-11">
                      <TableCell className="font-semibold px-4">{k.kelasNama}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{k.waliNama ?? "Belum ada wali"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-muted rounded-full overflow-hidden h-[4px]">
                            <div
                              className="bg-primary h-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted-foreground tabular-nums min-w-[32px] text-right">
                            {percentage}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-4">
                        {isComplete ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-success font-medium">
                            <span className="text-success text-xs">●</span> Final
                          </span>
                        ) : isProgress ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[color:var(--warning)] font-medium">
                            <span className="text-[color:var(--warning)] text-xs">●</span> Draf
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="text-muted-foreground/60 text-xs">○</span> Belum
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

  // ---------------- Wali kelas ----------------
  const ringkas = await ringkasWali(user.id, bulan, tahunNum);

  return (
    <div>
      <PageHeader
        title={`Halo, ${user.nama}`}
        description={labelPeriode(bulan, tahunNum)}
        action={periodeControl}
      />

      {ringkas.length === 0 ? (
        <Card className="border-border">
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Anda belum ditetapkan sebagai wali kelas pada tahun ajaran ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 mt-4">
          {ringkas.map((k) => (
            <Card key={k.kelasId} className="border-border">
              <CardContent className="py-5 flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold text-foreground">{k.kelasNama}</h2>
                  <span className="text-sm font-medium text-muted-foreground tabular-nums">
                    {k.final} / {k.total} final
                  </span>
                </div>
                
                <div className="w-full bg-slate-200 rounded-full overflow-hidden h-[6px]">
                  <div
                    className="bg-[#B2F042] h-full transition-all"
                    style={{ width: `${pct(k.final, k.total)}%` }}
                  />
                </div>

                <div className="flex justify-start">
                  <Button
                    size="sm"
                    variant="lime"
                    nativeButton={false}
                    render={
                      <Link
                        href={`/pengisian?kelas=${k.kelasId}&bulan=${bulan}&tahun=${tahunNum}`}
                      />
                    }
                  >
                    <PenLine className="h-4 w-4" />
                    {k.final === 0 ? "Mulai pengisian" : "Lanjutkan pengisian"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>

                {k.belum.length > 0 ? (
                  <div className="mt-2 border-t border-border pt-4">
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Belum final
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-2">
                      {k.belum.map((s) => (
                        <span key={s.id} className="text-sm flex items-center gap-1.5 min-w-0">
                          {s.status === "draft" ? (
                            <span className="text-[color:var(--warning)] font-bold text-xs shrink-0">●</span>
                          ) : (
                            <span className="text-muted-foreground/60 font-semibold text-xs shrink-0">○</span>
                          )}
                          <span className="truncate text-foreground text-xs" title={s.nama}>
                            {s.nama}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
