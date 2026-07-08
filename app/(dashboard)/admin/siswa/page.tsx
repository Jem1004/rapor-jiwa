import { requireAdmin } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { listSiswaTahunAktif } from "@/lib/db/queries/siswa";
import { opsiKelasTahunAktif } from "@/lib/db/queries/kelas";
import { PageHeader } from "@/components/page-header";
import { SiswaManager } from "@/components/admin/siswa-manager";

export const dynamic = "force-dynamic";

export default async function SiswaPage() {
  await requireAdmin();
  const [tahun, daftar, kelas] = await Promise.all([
    getTahunAktif(),
    listSiswaTahunAktif(),
    opsiKelasTahunAktif(),
  ]);

  const opsiKelas = kelas.map((k) => ({ value: k.id, label: k.nama }));

  return (
    <div>
      <PageHeader
        title="Siswa"
        description={
          tahun
            ? `${daftar.length} siswa · Tahun ajaran ${tahun.nama}`
            : "Belum ada tahun ajaran aktif"
        }
      />
      <SiswaManager
        daftar={daftar}
        opsiKelas={opsiKelas}
        adaTahunAktif={!!tahun}
      />
    </div>
  );
}
