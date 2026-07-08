"use client";

import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { CalendarPlus, Check, Loader2 } from "lucide-react";

import {
  buatTahunAjaran,
  aktifkanTahunAjaran,
} from "@/lib/actions/pengaturan";
import type { FormState } from "@/lib/actions/util";
import type { TahunAjaran } from "@/lib/db/schema";
import { useActionToast } from "@/components/use-action-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Tambah() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-10 rounded-md text-xs">
      {pending ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : <CalendarPlus className="h-4 w-4" />}
      Tambah
    </Button>
  );
}

export function TahunAjaranPanel({ daftar }: { daftar: TahunAjaran[] }) {
  const [state, action] = useActionState<FormState, FormData>(
    buatTahunAjaran,
    {}
  );
  const [pending, startTransition] = useTransition();
  const [aktifId, setAktifId] = useState<string | null>(null);
  useActionToast(state);

  function aktifkan(id: string) {
    setAktifId(id);
    startTransition(async () => {
      const res = await aktifkanTahunAjaran(id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message ?? "Gagal mengaktifkan.");
      setAktifId(null);
    });
  }

  return (
    <Card className="border border-border/40 shadow-sm rounded-lg">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold">Tahun ajaran</CardTitle>
        <CardDescription className="text-xs text-muted-foreground">
          Hanya satu tahun ajaran yang aktif. Kelas & siswa mengikuti tahun
          ajaran aktif.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <form action={action} className="flex flex-wrap items-end gap-3">
          <div className="grid flex-1 gap-1.5 min-w-[10rem]">
            <Label htmlFor="tahun-nama" className="text-[13px] font-medium text-foreground">Tahun ajaran baru</Label>
            <Input
              id="tahun-nama"
              name="nama"
              placeholder="2026/2027"
              className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
            />
            {state.errors?.nama ? (
              <p className="text-xs text-destructive">{state.errors.nama}</p>
            ) : null}
          </div>
          <Tambah />
        </form>

        <ul className="grid gap-2">
          {daftar.length === 0 ? (
            <li className="rounded-md border border-border p-4 text-center text-xs text-muted-foreground bg-muted/20">
              Belum ada tahun ajaran.
            </li>
          ) : (
            daftar.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/20 px-4 py-3 text-sm shadow-none"
              >
                <span className="flex items-center gap-2 font-medium">
                  {t.nama}
                  {t.aktif ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-800 font-bold px-2 py-0.5 rounded-full bg-emerald-100 uppercase tracking-wider">
                      Aktif
                    </span>
                  ) : null}
                </span>
                {t.aktif ? (
                  <span className="flex items-center gap-1 text-xs text-success font-medium">
                    <Check className="h-4 w-4" /> Sedang berjalan
                  </span>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs rounded-md"
                    onClick={() => aktifkan(t.id)}
                    disabled={pending && aktifId === t.id}
                  >
                    {pending && aktifId === t.id ? (
                      <Loader2 className="h-3 w-3 animate-spin mr-1" />
                    ) : null}
                    Aktifkan
                  </Button>
                )}
              </li>
            ))
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
