"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Save, Loader2 } from "lucide-react";

import { simpanPengaturan } from "@/lib/actions/pengaturan";
import type { FormState } from "@/lib/actions/util";
import type { PengaturanSekolah } from "@/lib/db/schema";
import { useActionToast } from "@/components/use-action-toast";
import { LogoUpload } from "@/components/admin/logo-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Simpan() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-9 rounded-md text-xs">
      {pending ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : <Save className="h-4 w-4" />}
      Simpan pengaturan
    </Button>
  );
}

function Err({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-xs text-destructive">{msg}</p>;
}

export function PengaturanForm({ data }: { data: PengaturanSekolah }) {
  const [state, action] = useActionState<FormState, FormData>(
    simpanPengaturan,
    {}
  );
  useActionToast(state);
  const e = state.errors ?? {};

  return (
    <Card className="border border-border/40 shadow-sm rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Profil sekolah</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Data ini muncul pada halaman masuk dan kop rapor cetak.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="namaSekolah" className="text-[13px] font-medium text-foreground">Nama sekolah</Label>
            <Input
              id="namaSekolah"
              name="namaSekolah"
              defaultValue={data.namaSekolah}
              placeholder="mis. SMK Harapan Bangsa"
              className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
            />
            <Err msg={e.namaSekolah} />
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="alamat" className="text-[13px] font-medium text-foreground">Alamat</Label>
            <Textarea
              id="alamat"
              name="alamat"
              defaultValue={data.alamat ?? ""}
              placeholder="Alamat sekolah (opsional)"
              rows={2}
              className="rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
            />
            <Err msg={e.alamat} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="namaKepsek" className="text-[13px] font-medium text-foreground">Nama kepala sekolah</Label>
              <Input
                id="namaKepsek"
                name="namaKepsek"
                defaultValue={data.namaKepsek ?? ""}
                placeholder="Opsional"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
              />
              <Err msg={e.namaKepsek} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="nipKepsek" className="text-[13px] font-medium text-foreground">NIP kepala sekolah</Label>
              <Input
                id="nipKepsek"
                name="nipKepsek"
                defaultValue={data.nipKepsek ?? ""}
                placeholder="Opsional"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
              />
              <Err msg={e.nipKepsek} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="kota" className="text-[13px] font-medium text-foreground">Kota (untuk tanggal cetak)</Label>
              <Input
                id="kota"
                name="kota"
                defaultValue={data.kota ?? ""}
                placeholder="mis. Penajam"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
              />
              <Err msg={e.kota} />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-[13px] font-medium text-foreground">
                Logo sekolah
              </Label>
              <LogoUpload nilaiAwal={data.logoUrl ?? ""} />
              <p className="text-[11px] text-muted-foreground">
                PNG/JPG, otomatis dikecilkan. Tampil di halaman masuk & kop
                rapor cetak.
              </p>
              <Err msg={e.logoUrl} />
            </div>
          </div>

          <div className="pt-2">
            <Simpan />
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
