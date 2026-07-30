import { Printer } from "lucide-react";

import { requireAdminOrWali } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { getKelasWali, getEntriKelasPeriode } from "@/lib/db/queries/rapor";
import { listKelasTahunAktif, type KelasRow } from "@/lib/db/queries/kelas";
import { listSiswaKelas } from "@/lib/db/queries/siswa";
import { getPengaturan } from "@/lib/db/queries/pengaturan";
import { getElemenMap } from "@/lib/db/queries/elemen";
import { periodeBerjalan, labelPeriode, tanggalPanjang } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { PeriodeControls } from "@/components/pengisian/periode-controls";
import {
  CetakClient,
  type FinalSiswa,
  type KopData,
} from "@/components/rapor/cetak-client";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function Kosong({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div>
      <PageHeader title="Cetak Rapor" />
      <Card className="border border-border/40 shadow-sm rounded-lg">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-md bg-secondary text-foreground border border-border">
            <Printer className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-foreground">{judul}</p>
          <p className="max-w-sm text-xs text-muted-foreground">{isi}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function CetakPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string; bulan?: string; tahun?: string }>;
}) {
  const user = await requireAdminOrWali();
  const tahun = await getTahunAktif();
  if (!tahun) {
    return (
      <Kosong
        judul="Belum ada tahun ajaran aktif"
        isi="Hubungi admin sekolah untuk mengaktifkan tahun ajaran."
      />
    );
  }

  // Admin boleh mencetak rapor kelas manapun; wali kelas hanya kelasnya sendiri.
  const kelasList =
    user.role === "admin"
      ? await listKelasTahunAktif()
      : await getKelasWali(user.id, tahun.id);
  if (kelasList.length === 0) {
    return user.role === "admin" ? (
      <Kosong
        judul="Belum ada kelas"
        isi="Buat kelas terlebih dahulu di menu Kelas sebelum mencetak Rapor Jiwa."
      />
    ) : (
      <Kosong
        judul="Anda belum mengampu kelas"
        isi="Admin sekolah belum menetapkan Anda sebagai wali kelas."
      />
    );
  }

  const sp = await searchParams;
  const now = periodeBerjalan();
  const kelasId =
    kelasList.find((k) => k.id === sp.kelas)?.id ?? kelasList[0].id;
  const kelasDipilih = kelasList.find((k) => k.id === kelasId)!;
  const kelasNama = kelasDipilih.nama;
  const waliNamaKelas =
    user.role === "admin" ? (kelasDipilih as KelasRow).waliNama : user.nama;
  const bulan = Math.min(Math.max(Number(sp.bulan) || now.bulan, 1), 12);
  const tahunNum = Number(sp.tahun) || now.tahun;

  const [daftarSiswa, entriMap, pengaturan, elemenMap] = await Promise.all([
    listSiswaKelas(kelasId),
    getEntriKelasPeriode(kelasId, bulan, tahunNum),
    getPengaturan(),
    getElemenMap(),
  ]);

  const finalSiswa: FinalSiswa[] = [];
  for (const s of daftarSiswa) {
    const e = entriMap.get(s.id);
    if (e && e.status === "final") {
      finalSiswa.push({
        siswaId: s.id,
        nama: s.nama,
        nisn: s.nisn,
        momen: e.momenSpesifik,
        sudahDicetak: !!e.printedAt,
        items: e.items.map((it) => ({
          label: elemenMap[it.elemen]?.label ?? it.elemen,
          positif: it.teksPositif,
          dukungan: it.teksDukungan,
        })),
      });
    }
  }

  const kop: KopData = {
    namaSekolah: pengaturan.namaSekolah,
    alamat: pengaturan.alamat,
    logoUrl: pengaturan.logoUrl,
    kota: pengaturan.kota,
    namaKepsek: pengaturan.namaKepsek,
    nipKepsek: pengaturan.nipKepsek,
    waliNama: waliNamaKelas ?? "",
    periodeLabel: labelPeriode(bulan, tahunNum),
    tanggalCetak: tanggalPanjang(),
  };

  const opsiKelas = kelasList.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <div>
      <div className="cetak-chrome">
        <PageHeader
          title="Cetak Rapor"
          description={`${kelasNama} · ${labelPeriode(bulan, tahunNum)} · ${finalSiswa.length} rapor final`}
          action={
            <PeriodeControls
              kelasId={kelasId}
              bulan={bulan}
              tahun={tahunNum}
              opsiKelas={opsiKelas}
              basePath="/cetak"
            />
          }
        />
      </div>
      <CetakClient
        kop={kop}
        kelasNama={kelasNama}
        finalSiswa={finalSiswa}
        bulan={bulan}
        tahun={tahunNum}
      />
    </div>
  );
}
