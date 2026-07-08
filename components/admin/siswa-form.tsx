"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";

import type { FormState } from "@/lib/actions/util";
import type { SiswaRow } from "@/lib/db/queries/siswa";
import { useActionToast } from "@/components/use-action-toast";
import { FormSelect, type Opsi } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter } from "@/components/ui/dialog";

function Kirim({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-9 rounded-md text-xs">
      {pending ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : null}
      {label}
    </Button>
  );
}

const JK_OPSI: Opsi[] = [
  { value: "", label: "— Tidak diisi —" },
  { value: "L", label: "Laki-laki" },
  { value: "P", label: "Perempuan" },
];

export function SiswaForm({
  action,
  opsiKelas,
  awal,
  kelasDefaultId,
  submitLabel,
  onDone,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  opsiKelas: Opsi[];
  awal?: SiswaRow;
  kelasDefaultId?: string;
  submitLabel: string;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  useActionToast(state, onDone);
  const e = state.errors ?? {};

  return (
    <form action={formAction} className="grid gap-4 mt-2">
      {awal ? <input type="hidden" name="id" value={awal.id} /> : null}
      {awal ? (
        <input
          type="hidden"
          name="aktif"
          value={awal.aktif ? "true" : "false"}
        />
      ) : null}

      <div className="grid gap-1.5">
        <Label htmlFor="s-nama" className="text-[13px] font-medium text-foreground">Nama siswa</Label>
        <Input
          id="s-nama"
          name="nama"
          defaultValue={awal?.nama ?? ""}
          className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          placeholder="mis. Rian Hidayat"
        />
        {e.nama ? <p className="text-xs text-destructive">{e.nama}</p> : null}
      </div>

      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium text-foreground">Kelas</Label>
        <FormSelect
          name="kelasId"
          options={opsiKelas}
          defaultValue={awal?.kelasId ?? kelasDefaultId ?? ""}
          placeholder="Pilih kelas"
        />
        {e.kelasId ? (
          <p className="text-xs text-destructive">{e.kelasId}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="s-nisn" className="text-[13px] font-medium text-foreground">NISN</Label>
          <Input
            id="s-nisn"
            name="nisn"
            defaultValue={awal?.nisn ?? ""}
            placeholder="Opsional"
            className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
          />
        </div>
        <div className="grid gap-1.5">
          <Label className="text-[13px] font-medium text-foreground">Jenis kelamin</Label>
          <FormSelect
            name="jenisKelamin"
            options={JK_OPSI}
            defaultValue={awal?.jenisKelamin ?? ""}
            placeholder="— Tidak diisi —"
          />
        </div>
      </div>

      <DialogFooter className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onDone} className="h-9 rounded-md text-xs">
          Batal
        </Button>
        <Kirim label={submitLabel} />
      </DialogFooter>
    </form>
  );
}
