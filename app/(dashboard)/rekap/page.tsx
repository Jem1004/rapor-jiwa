import { BookOpen } from "lucide-react";

import { requireWaliKelas } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import {
  getKelasWali,
  getRekapSemesterKelas,
} from "@/lib/db/queries/rapor";
import { listSiswaKelas } from "@/lib/db/queries/siswa";
import { getPengaturan } from "@/lib/db/queries/pengaturan";
import { getElemenMap } from "@/lib/db/queries/elemen";
import {
  tahunMulaiAjaran,
  bulanSemester,
  labelSemester,
  semesterBerjalan,
  labelPeriode,
  tanggalPanjang,
  type Semester,
} from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import {
  RekapClient,
  type RekapSiswa,
  type RekapKop,
} from "@/components/rapor/rekap-client";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function Kosong({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div>
      <PageHeader title="Rekap Semester" />
      <Card className="border border-border/40 shadow-sm rounded-lg">
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-md bg-secondary text-foreground border border-border">
            <BookOpen className="h-6 w-6" />
          </span>
          <p className="text-sm font-semibold text-foreground">{judul}</p>
          <p className="max-w-sm text-xs text-muted-foreground">{isi}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function RekapPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string; semester?: string }>;
}) {
  const user = await requireWaliKelas();
  const tahun = await getTahunAktif();
  if (!tahun) {
    return (
      <Kosong
        judul="Belum ada tahun ajaran aktif"
        isi="Hubungi admin sekolah untuk mengaktifkan tahun ajaran."
      />
    );
  }

  const kelasWali = await getKelasWali(user.id, tahun.id);
  if (kelasWali.length === 0) {
    return (
      <Kosong
        judul="Anda belum mengampu kelas"
        isi="Admin sekolah belum menetapkan Anda sebagai wali kelas."
      />
    );
  }

  const sp = await searchParams;
  const kelasId =
    kelasWali.find((k) => k.id === sp.kelas)?.id ?? kelasWali[0].id;
  const kelasNama = kelasWali.find((k) => k.id === kelasId)!.nama;
  const semester: Semester =
    sp.semester === "2" ? 2 : sp.semester === "1" ? 1 : semesterBerjalan();

  const startYear = tahunMulaiAjaran(tahun.nama);
  const bulanList = bulanSemester(semester, startYear);
  const tahunKalender = bulanList[0].tahun;
  const bulanMin = bulanList[0].bulan;
  const bulanMax = bulanList[bulanList.length - 1].bulan;

  const [daftarSiswa, rekapMap, pengaturan, elemenMap] = await Promise.all([
    listSiswaKelas(kelasId),
    getRekapSemesterKelas(kelasId, tahunKalender, bulanMin, bulanMax),
    getPengaturan(),
    getElemenMap(),
  ]);

  const daftar: RekapSiswa[] = [];
  for (const s of daftarSiswa) {
    const entri = rekapMap.get(s.id);
    if (!entri || entri.length === 0) continue;
    daftar.push({
      siswaId: s.id,
      nama: s.nama,
      nisn: s.nisn,
      bulanFinal: entri.map((b) => ({
        bulanLabel: labelPeriode(b.bulan, b.tahun),
        momen: b.momenSpesifik,
        items: b.items.map((it) => ({
          label: elemenMap[it.elemen]?.label ?? it.elemen,
          positif: it.teksPositif,
          dukungan: it.teksDukungan,
        })),
      })),
    });
  }

  const kop: RekapKop = {
    namaSekolah: pengaturan.namaSekolah,
    alamat: pengaturan.alamat,
    logoUrl: pengaturan.logoUrl,
    kota: pengaturan.kota,
    namaKepsek: pengaturan.namaKepsek,
    nipKepsek: pengaturan.nipKepsek,
    waliNama: user.nama,
    semesterLabel: labelSemester(semester),
    tahunAjaran: tahun.nama,
    tanggalCetak: tanggalPanjang(),
  };

  const opsiKelas = kelasWali.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <div>
      <div className="cetak-chrome">
        <PageHeader
          title="Rekap Semester"
          description={`${kelasNama} · Semester ${labelSemester(semester)} · ${tahun.nama} · ${daftar.length} siswa`}
        />
      </div>
      <RekapClient
        kop={kop}
        kelasNama={kelasNama}
        daftar={daftar}
        kelasId={kelasId}
        semester={semester}
        opsiKelas={opsiKelas}
      />
    </div>
  );
}
