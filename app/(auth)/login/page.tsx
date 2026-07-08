import { getPengaturan } from "@/lib/db/queries/pengaturan";
import { Card, CardContent } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const pengaturan = await getPengaturan().catch(() => null);
  const namaSekolah = pengaturan?.namaSekolah?.trim();

  return (
    <div className="grid gap-6">
      <div className="flex flex-col items-center gap-3 text-center">
        {pengaturan?.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={pengaturan.logoUrl}
            alt="Logo sekolah"
            className="h-12 w-12 rounded-md object-contain"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#B2F042] text-[#111827] text-base font-extrabold shadow-sm">
            RJ
          </div>
        )}
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Rapor Jiwa
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {namaSekolah || "Catatan perhatian bulanan untuk setiap siswa"}
          </p>
        </div>
      </div>

      <Card className="border border-border/40 shadow-md rounded-lg">
        <CardContent className="pt-6">
          <LoginForm next={next} />
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        Masuk untuk melanjutkan. Hubungi admin sekolah bila lupa kata sandi.
      </p>
    </div>
  );
}
