import { requireAdmin } from "@/lib/auth-helpers";
import { listWaliKelas } from "@/lib/db/queries/guru";
import { PageHeader } from "@/components/page-header";
import { GuruManager } from "@/components/admin/guru-manager";

export const dynamic = "force-dynamic";

export default async function GuruPage() {
  await requireAdmin();
  const daftar = await listWaliKelas();

  return (
    <div>
      <PageHeader
        title="Wali Kelas"
        description="Kelola akun guru wali kelas dan kata sandi mereka."
      />
      <GuruManager daftar={daftar} />
    </div>
  );
}
