"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { NAMA_BULAN } from "@/lib/domain";
import { opsiTahun } from "@/lib/dates";

export function PeriodeControls({
  kelasId,
  bulan,
  tahun,
  opsiKelas,
  basePath = "/pengisian",
}: {
  kelasId: string;
  bulan: number;
  tahun: number;
  opsiKelas: { value: string; label: string }[];
  basePath?: string;
}) {
  const router = useRouter();

  function go(next: { kelas?: string; bulan?: number; tahun?: number }) {
    const params = new URLSearchParams();
    params.set("kelas", next.kelas ?? kelasId);
    params.set("bulan", String(next.bulan ?? bulan));
    params.set("tahun", String(next.tahun ?? tahun));
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {opsiKelas.length > 1 ? (
        <Select value={kelasId} onValueChange={(v) => go({ kelas: String(v) })}>
          <SelectTrigger className="h-10 w-auto min-w-[9rem]">
            {/* Base UI Select.Value merender nilai mentah (UUID/angka) —
                tampilkan label secara eksplisit. */}
            <SelectValue>
              {opsiKelas.find((k) => k.value === kelasId)?.label ?? "Pilih kelas"}
            </SelectValue>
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
        value={String(bulan)}
        onValueChange={(v) => go({ bulan: Number(v) })}
      >
        <SelectTrigger className="h-10 w-auto min-w-[8rem]">
          <SelectValue>{NAMA_BULAN[bulan - 1] ?? "Bulan"}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {NAMA_BULAN.map((nama, i) => (
            <SelectItem key={nama} value={String(i + 1)}>
              {nama}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={String(tahun)}
        onValueChange={(v) => go({ tahun: Number(v) })}
      >
        <SelectTrigger className="h-10 w-auto min-w-[6rem]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {opsiTahun(tahun).map((t) => (
            <SelectItem key={t} value={String(t)}>
              {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
