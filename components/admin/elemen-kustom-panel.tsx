"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  CircleOff,
  CircleCheck,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import {
  buatElemenKustom,
  ubahElemenKustom,
  setAktifElemenKustom,
  hapusElemenKustom,
} from "@/lib/actions/elemen";
import type { ElemenKustomRow } from "@/lib/db/queries/elemen";
import { cn } from "@/lib/utils";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type FormNilai = {
  label: string;
  deskripsi: string;
  pemanduPositif: string;
  pemanduDukungan: string;
};

const KOSONG: FormNilai = {
  label: "",
  deskripsi: "",
  pemanduPositif: "",
  pemanduDukungan: "",
};

function ElemenForm({
  awal,
  submitLabel,
  onSubmit,
  pending,
  errLabel,
}: {
  awal: FormNilai;
  submitLabel: string;
  onSubmit: (v: FormNilai) => void;
  pending: boolean;
  errLabel?: string;
}) {
  const [v, setV] = useState<FormNilai>(awal);

  return (
    <div className="grid gap-4 mt-1">
      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium">
          Nama elemen<span className="text-destructive"> *</span>
        </Label>
        <Input
          value={v.label}
          onChange={(e) => setV({ ...v, label: e.target.value })}
          placeholder="mis. Kemandirian Belajar"
          className="h-10 rounded-md text-sm"
          maxLength={60}
        />
        {errLabel ? (
          <p className="text-xs text-destructive">{errLabel}</p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium text-muted-foreground">
          Deskripsi singkat <span className="font-normal">(opsional)</span>
        </Label>
        <Input
          value={v.deskripsi}
          onChange={(e) => setV({ ...v, deskripsi: e.target.value })}
          placeholder="Apa yang diamati pada elemen ini"
          className="h-10 rounded-md text-sm"
          maxLength={200}
        />
      </div>
      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium text-muted-foreground">
          Pemandu &ldquo;hal positif&rdquo; <span className="font-normal">(opsional)</span>
        </Label>
        <Input
          value={v.pemanduPositif}
          onChange={(e) => setV({ ...v, pemanduPositif: e.target.value })}
          placeholder="Pertanyaan pembuka untuk guru"
          className="h-10 rounded-md text-sm"
          maxLength={200}
        />
      </div>
      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium text-muted-foreground">
          Pemandu &ldquo;hal yang didukung&rdquo; <span className="font-normal">(opsional)</span>
        </Label>
        <Input
          value={v.pemanduDukungan}
          onChange={(e) => setV({ ...v, pemanduDukungan: e.target.value })}
          placeholder="Pertanyaan pembuka untuk guru"
          className="h-10 rounded-md text-sm"
          maxLength={200}
        />
      </div>
      <DialogFooter>
        <Button
          variant="lime"
          onClick={() => onSubmit(v)}
          disabled={pending || v.label.trim().length < 3}
          className="h-10 rounded-md text-xs font-bold"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitLabel}
        </Button>
      </DialogFooter>
    </div>
  );
}

export function ElemenKustomPanel({ daftar }: { daftar: ElemenKustomRow[] }) {
  const [tambahOpen, setTambahOpen] = useState(false);
  const [edit, setEdit] = useState<ElemenKustomRow | null>(null);
  const [errLabel, setErrLabel] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function tambah(v: FormNilai) {
    setErrLabel(undefined);
    startTransition(async () => {
      const res = await buatElemenKustom(v);
      if (res.ok) {
        toast.success(res.message);
        setTambahOpen(false);
      } else {
        setErrLabel(res.errors?.label);
        if (!res.errors?.label) toast.error(res.message ?? "Gagal.");
      }
    });
  }

  function simpanUbah(id: string, v: FormNilai) {
    setErrLabel(undefined);
    startTransition(async () => {
      const res = await ubahElemenKustom(id, v);
      if (res.ok) {
        toast.success(res.message);
        setEdit(null);
      } else {
        setErrLabel(res.errors?.label);
        if (!res.errors?.label) toast.error(res.message ?? "Gagal.");
      }
    });
  }

  function toggleAktif(row: ElemenKustomRow) {
    startTransition(async () => {
      const res = await setAktifElemenKustom(row.id, !row.aktif);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message ?? "Gagal.");
    });
  }

  function hapus(row: ElemenKustomRow) {
    if (
      !confirm(
        `Hapus elemen "${row.label}"? Rapor lama yang sudah memakai elemen ini tetap tersimpan, tapi akan menampilkan kode mentah, bukan nama elemen. Gunakan "Nonaktifkan" bila ingin riwayat lama tetap tampil rapi.`
      )
    )
      return;
    startTransition(async () => {
      const res = await hapusElemenKustom(row.id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message ?? "Gagal menghapus.");
    });
  }

  return (
    <Card className="border border-border/40 shadow-sm rounded-lg">
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle className="text-sm font-semibold">
            Elemen perhatian kustom
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground mt-1">
            Tambahan di luar 5 elemen standar. Buatan admin berlaku untuk semua
            wali kelas; buatan wali hanya untuk dirinya. Nonaktifkan (bukan
            hapus) agar riwayat rapor lama tetap terbaca.
          </CardDescription>
        </div>
        <Dialog
          open={tambahOpen}
          onOpenChange={(v) => {
            setTambahOpen(v);
            if (!v) setErrLabel(undefined);
          }}
        >
          <DialogTrigger
            render={<Button variant="outline" size="sm" className="h-9 rounded-md text-xs shrink-0" />}
          >
            <Plus className="h-4 w-4" />
            Tambah
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">
                Buat elemen perhatian
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Elemen berlaku global untuk semua wali kelas. Isinya tetap
                catatan naratif — bukan nilai atau skor.
              </DialogDescription>
            </DialogHeader>
            <ElemenForm
              awal={KOSONG}
              submitLabel="Buat elemen"
              onSubmit={tambah}
              pending={pending}
              errLabel={errLabel}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {daftar.length === 0 ? (
          <p className="rounded-md border border-border bg-muted/20 p-4 text-center text-xs text-muted-foreground">
            Belum ada elemen kustom. Lima elemen standar selalu tersedia.
          </p>
        ) : (
          <ul className="grid gap-2">
            {daftar.map((el) => (
              <li
                key={el.id}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/20 px-4 py-3",
                  !el.aktif && "opacity-60"
                )}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground flex flex-wrap items-center gap-2">
                    {el.label}
                    {!el.aktif ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-full">
                        Nonaktif
                      </span>
                    ) : null}
                  </p>
                  {el.deskripsi ? (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {el.deskripsi}
                    </p>
                  ) : null}
                  <p className="text-[11px] text-muted-foreground/80 mt-1">
                    Dibuat oleh {el.pembuatNama}
                    {el.pembuatRole === "admin" ? " (admin · global)" : " (wali kelas)"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-md"
                    onClick={() => setEdit(el)}
                    aria-label="Ubah elemen"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 rounded-md text-xs"
                    onClick={() => toggleAktif(el)}
                    disabled={pending}
                  >
                    {el.aktif ? (
                      <CircleOff className="h-3.5 w-3.5" />
                    ) : (
                      <CircleCheck className="h-3.5 w-3.5" />
                    )}
                    {el.aktif ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-md text-muted-foreground hover:text-destructive"
                    onClick={() => hapus(el)}
                    disabled={pending}
                    aria-label={`Hapus elemen ${el.label}`}
                    title="Hapus permanen"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      {edit ? (
        <Dialog
          open={!!edit}
          onOpenChange={(v) => {
            if (!v) {
              setEdit(null);
              setErrLabel(undefined);
            }
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">
                Ubah elemen
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Perubahan label ikut memengaruhi tampilan rapor lama yang
                memakai elemen ini.
              </DialogDescription>
            </DialogHeader>
            <ElemenForm
              awal={{
                label: edit.label,
                deskripsi: edit.deskripsi ?? "",
                pemanduPositif: edit.pemanduPositif ?? "",
                pemanduDukungan: edit.pemanduDukungan ?? "",
              }}
              submitLabel="Simpan"
              onSubmit={(v) => simpanUbah(edit.id, v)}
              pending={pending}
              errLabel={errLabel}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </Card>
  );
}
