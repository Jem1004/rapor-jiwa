import { PenLine } from "lucide-react";

import { requireAdminOrWali } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { getKelasWali, getEntriKelasPeriode } from "@/lib/db/queries/rapor";
import { opsiKelasTahunAktif } from "@/lib/db/queries/kelas";
import { listSiswaKelas } from "@/lib/db/queries/siswa";
import { listElemenTersedia, getElemenMap } from "@/lib/db/queries/elemen";
import {
  PEMANDU_DEFAULT_DUKUNGAN,
  PEMANDU_DEFAULT_POSITIF,
  type ElemenInfo,
} from "@/lib/domain";
import { periodeBerjalan, labelPeriode } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { PeriodeControls } from "@/components/pengisian/periode-controls";
import { ImportIsianDialog } from "@/components/pengisian/import-isian-dialog";
import {
  PengisianClient,
  type EntriAwal,
} from "@/components/pengisian/pengisian-client";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function Kosong({ judul, isi }: { judul: string; isi: string }) {
  return (
    <div>
      <PageHeader title="Pengisian" />
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="text-muted-foreground">
            <PenLine className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-foreground">{judul}</p>
          <p className="max-w-sm text-xs text-muted-foreground">{isi}</p>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function PengisianPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string; bulan?: string; tahun?: string; siswa?: string }>;
}) {
  const user = await requireAdminOrWali();
  const tahun = await getTahunAktif();
  if (!tahun) {
    return (
      <Kosong
        judul="Belum ada tahun ajaran aktif"
        isi="Hubungi admin sekolah untuk mengaktifkan tahun ajaran terlebih dahulu."
      />
    );
  }

  // Admin boleh mengisi siswa di kelas manapun; wali kelas hanya kelasnya sendiri.
  const kelasList =
    user.role === "admin"
      ? await opsiKelasTahunAktif()
      : await getKelasWali(user.id, tahun.id);
  if (kelasList.length === 0) {
    return user.role === "admin" ? (
      <Kosong
        judul="Belum ada kelas"
        isi="Buat kelas terlebih dahulu di menu Kelas sebelum mengisi Rapor Jiwa."
      />
    ) : (
      <Kosong
        judul="Anda belum mengampu kelas"
        isi="Admin sekolah belum menetapkan Anda sebagai wali kelas pada tahun ajaran ini."
      />
    );
  }

  const sp = await searchParams;
  const now = periodeBerjalan();
  const kelasId =
    kelasList.find((k) => k.id === sp.kelas)?.id ?? kelasList[0].id;
  const kelasNama = kelasList.find((k) => k.id === kelasId)!.nama;
  const bulan = Math.min(Math.max(Number(sp.bulan) || now.bulan, 1), 12);
  const tahunNum = Number(sp.tahun) || now.tahun;
  const initialSiswaId = sp.siswa || "";

  const [daftarSiswa, entriMap, elemenTersedia, elemenMapSemua] =
    await Promise.all([
      listSiswaKelas(kelasId),
      getEntriKelasPeriode(kelasId, bulan, tahunNum),
      listElemenTersedia(user.id),
      getElemenMap(),
    ]);

  const entriAwal: Record<string, EntriAwal> = {};
  for (const s of daftarSiswa) {
    const e = entriMap.get(s.id);
    if (e) {
      entriAwal[s.id] = {
        status: e.status,
        momenSpesifik: e.momenSpesifik,
        items: e.items,
      };
    }
  }

  // Entri lama bisa memuat elemen kustom yang sudah nonaktif / milik wali
  // sebelumnya — sertakan definisinya agar tetap terbaca & tidak hilang
  // saat entri diedit ulang.
  const elemenList: ElemenInfo[] = [...elemenTersedia];
  const kodeAda = new Set(elemenList.map((e) => e.kode));
  for (const e of entriMap.values()) {
    for (const it of e.items) {
      if (kodeAda.has(it.elemen)) continue;
      kodeAda.add(it.elemen);
      elemenList.push(
        elemenMapSemua[it.elemen] ?? {
          kode: it.elemen,
          label: it.elemen,
          deskripsi: "",
          pemanduPositif: PEMANDU_DEFAULT_POSITIF,
          pemanduDukungan: PEMANDU_DEFAULT_DUKUNGAN,
          kustom: true,
        }
      );
    }
  }

  const opsiKelas = kelasList.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <div>
      <PageHeader
        title="Pengisian Rapor Jiwa"
        description={`${kelasNama} · ${labelPeriode(bulan, tahunNum)}`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <ImportIsianDialog
              kelasId={kelasId}
              kelasNama={kelasNama}
              bulan={bulan}
              tahun={tahunNum}
              siswa={daftarSiswa.map((s) => ({
                id: s.id,
                nama: s.nama,
                nisn: s.nisn,
              }))}
              elemen={elemenList}
              kodeDefault={elemenTersedia.map((e) => e.kode)}
            />
            <PeriodeControls
              kelasId={kelasId}
              bulan={bulan}
              tahun={tahunNum}
              opsiKelas={opsiKelas}
            />
          </div>
        }
      />
      <PengisianClient
        kelasNama={kelasNama}
        bulan={bulan}
        tahun={tahunNum}
        siswa={daftarSiswa.map((s) => ({
          id: s.id,
          nama: s.nama,
          jenisKelamin: s.jenisKelamin,
        }))}
        entriAwal={entriAwal}
        elemen={elemenList}
        initialSiswaId={initialSiswaId}
      />
    </div>
  );
}
