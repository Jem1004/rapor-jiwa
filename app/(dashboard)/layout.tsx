import { requireUser } from "@/lib/auth-helpers";
import { getPengaturan } from "@/lib/db/queries/pengaturan";
import { AppShell, type NavItem } from "@/components/app-shell";

export const dynamic = "force-dynamic";

const NAV_WALI: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: "dashboard" },
  { href: "/pengisian", label: "Pengisian", icon: "pengisian" },
  { href: "/cetak", label: "Cetak", icon: "cetak" },
  { href: "/rekap", label: "Rekap Semester", icon: "rekap" },
];

const NAV_ADMIN: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: "dashboard" },
  { href: "/pengisian", label: "Pengisian", icon: "pengisian" },
  { href: "/cetak", label: "Cetak", icon: "cetak" },
  { href: "/admin/kelas", label: "Kelas", icon: "kelas" },
  { href: "/admin/siswa", label: "Siswa", icon: "siswa" },
  { href: "/admin/guru", label: "Guru", icon: "guru" },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: "pengaturan" },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const pengaturan = await getPengaturan().catch(() => null);
  const nav = user.role === "admin" ? NAV_ADMIN : NAV_WALI;

  return (
    <AppShell
      user={{ nama: user.nama, role: user.role }}
      nav={nav}
      namaSekolah={pengaturan?.namaSekolah ?? ""}
      logoUrl={pengaturan?.logoUrl ?? null}
    >
      {children}
    </AppShell>
  );
}
