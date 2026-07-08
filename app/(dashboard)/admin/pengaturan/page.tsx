import { requireAdmin } from "@/lib/auth-helpers";
import { getPengaturan } from "@/lib/db/queries/pengaturan";
import { listTahun } from "@/lib/db/queries/tahun-ajaran";
import { listSemuaElemenKustom } from "@/lib/db/queries/elemen";
import { PageHeader } from "@/components/page-header";
import { PengaturanForm } from "@/components/admin/pengaturan-form";
import { TahunAjaranPanel } from "@/components/admin/tahun-ajaran-panel";
import { ElemenKustomPanel } from "@/components/admin/elemen-kustom-panel";

export const dynamic = "force-dynamic";

export default async function PengaturanPage() {
  await requireAdmin();
  const [pengaturan, daftarTahun, daftarElemen] = await Promise.all([
    getPengaturan(),
    listTahun(),
    listSemuaElemenKustom(),
  ]);

  return (
    <div>
      <PageHeader
        title="Pengaturan"
        description="Kelola profil sekolah, tahun ajaran, dan elemen perhatian."
      />
      <div className="grid gap-6">
        <PengaturanForm data={pengaturan} />
        <TahunAjaranPanel daftar={daftarTahun} />
        <ElemenKustomPanel daftar={daftarElemen} />
      </div>
    </div>
  );
}
