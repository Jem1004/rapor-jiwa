import { requireAdmin } from "@/lib/auth-helpers";
import { getTahunAktif } from "@/lib/db/queries/tahun-ajaran";
import { listKelasTahunAktif } from "@/lib/db/queries/kelas";
import { opsiWaliKelas } from "@/lib/db/queries/guru";
import { PageHeader } from "@/components/page-header";
import { KelasManager } from "@/components/admin/kelas-manager";

export const dynamic = "force-dynamic";

export default async function KelasPage() {
  await requireAdmin();
  const [tahun, daftar, wali] = await Promise.all([
    getTahunAktif(),
    listKelasTahunAktif(),
    opsiWaliKelas(),
  ]);

  const opsiWali = wali.map((w) => ({ value: w.id, label: w.nama }));

  return (
    <div>
      <PageHeader
        title="Kelas"
        description={
          tahun
            ? `Tahun ajaran aktif: ${tahun.nama}`
            : "Belum ada tahun ajaran aktif"
        }
      />
      <KelasManager
        daftar={daftar}
        opsiWali={opsiWali}
        adaTahunAktif={!!tahun}
      />
    </div>
  );
}
