"use client";

import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import {
  Loader2,
  Pencil,
  Plus,
  School,
  Trash2,
} from "lucide-react";

import {
  buatKelas,
  ubahKelas,
  hapusKelas,
  hapusKelasBanyak,
} from "@/lib/actions/kelas";
import type { FormState } from "@/lib/actions/util";
import type { KelasRow } from "@/lib/db/queries/kelas";
import { useActionToast } from "@/components/use-action-toast";
import { FormSelect, type Opsi } from "@/components/form-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function Kirim({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-9 rounded-md text-xs">
      {pending ? <Loader2 className="animate-spin h-3.5 w-3.5" /> : null}
      {label}
    </Button>
  );
}

function KelasForm({
  action,
  opsiWali,
  awal,
  submitLabel,
  onDone,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  opsiWali: Opsi[];
  awal?: KelasRow;
  submitLabel: string;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});
  useActionToast(state, onDone);
  const waliOptions: Opsi[] = [
    { value: "", label: "— Tanpa wali kelas —" },
    ...opsiWali,
  ];

  return (
    <form action={formAction} className="grid gap-4 mt-2">
      {awal ? <input type="hidden" name="id" value={awal.id} /> : null}
      <div className="grid gap-1.5">
        <Label htmlFor="k-nama" className="text-[13px] font-medium text-foreground">Nama kelas</Label>
        <Input
          id="k-nama"
          name="nama"
          defaultValue={awal?.nama ?? ""}
          placeholder="mis. X TKJ 1"
          className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
        />
        {state.errors?.nama ? (
          <p className="text-xs text-destructive">{state.errors.nama}</p>
        ) : null}
      </div>
      <div className="grid gap-1.5">
        <Label className="text-[13px] font-medium text-foreground">Wali kelas</Label>
        <FormSelect
          name="waliKelasId"
          options={waliOptions}
          defaultValue={awal?.waliKelasId ?? ""}
          placeholder="— Tanpa wali kelas —"
        />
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

export function KelasManager({
  daftar,
  opsiWali,
  adaTahunAktif,
}: {
  daftar: KelasRow[];
  opsiWali: Opsi[];
  adaTahunAktif: boolean;
}) {
  const [tambahOpen, setTambahOpen] = useState(false);
  const [edit, setEdit] = useState<KelasRow | null>(null);
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function hapus(k: KelasRow) {
    if (!confirm(`Hapus kelas ${k.nama}?`)) return;
    startTransition(async () => {
      const res = await hapusKelas(k.id);
      if (res.ok) toast.success(res.message);
      else toast.error(res.message ?? "Gagal menghapus.");
    });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelected((prev) => {
      const semuaTerpilih = daftar.length > 0 && daftar.every((k) => prev.has(k.id));
      const next = new Set(prev);
      for (const k of daftar) {
        if (semuaTerpilih) next.delete(k.id);
        else next.add(k.id);
      }
      return next;
    });
  }

  function bulkHapus() {
    if (selected.size === 0) return;
    if (!confirm(`Hapus ${selected.size} kelas terpilih?`)) return;
    startTransition(async () => {
      const res = await hapusKelasBanyak(Array.from(selected));
      if (res.ok) toast.success(res.message ?? "Berhasil dihapus.");
      else toast.warning(res.message ?? "Sebagian gagal dihapus.");
      setSelected(new Set());
    });
  }

  if (!adaTahunAktif) {
    return (
      <Card className="border-border shadow-none">
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Belum ada tahun ajaran aktif. Buat dan aktifkan tahun ajaran di menu
          Pengaturan terlebih dahulu.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Dialog open={tambahOpen} onOpenChange={setTambahOpen}>
          <DialogTrigger render={<Button size="sm" />}>
            <Plus className="h-4 w-4" />
            Tambah kelas
          </DialogTrigger>
          <DialogContent className="max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">Tambah kelas</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Kelas dibuat pada tahun ajaran yang sedang aktif.
              </DialogDescription>
            </DialogHeader>
            <KelasForm
              action={buatKelas}
              opsiWali={opsiWali}
              submitLabel="Buat kelas"
              onDone={() => setTambahOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-muted-foreground bg-card rounded-lg border border-border/40 shadow-sm">
          <School className="h-5 w-5 mb-2 text-muted-foreground" />
          <p className="mb-4 text-foreground text-sm">Belum ada kelas.</p>
          <Button size="sm" onClick={() => setTambahOpen(true)}>
            <Plus className="h-4 w-4" /> Tambah kelas
          </Button>
        </div>
      ) : (
        <>
          {selected.size > 0 ? (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5">
              <span className="text-xs font-semibold text-foreground tabular-nums">
                {selected.size} kelas dipilih
              </span>
              <div className="flex-1" />
              <Button
                size="sm"
                variant="outline"
                className="h-8 rounded-md text-xs text-destructive hover:text-destructive"
                disabled={pending}
                onClick={bulkHapus}
              >
                Hapus
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 rounded-md text-xs"
                onClick={() => setSelected(new Set())}
              >
                Batal
              </Button>
            </div>
          ) : null}
          {/* Desktop Table View */}
          <div className="hidden sm:block border border-border/40 shadow-sm rounded-lg bg-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10 px-4">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua"
                      checked={daftar.length > 0 && daftar.every((k) => selected.has(k.id))}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                    />
                  </TableHead>
                  <TableHead className="px-4">Nama Kelas</TableHead>
                  <TableHead>Wali Kelas</TableHead>
                  <TableHead>Jumlah Siswa</TableHead>
                  <TableHead className="text-right px-4 w-[100px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((k) => (
                  <TableRow key={k.id} className="h-11">
                    <TableCell className="px-4">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${k.nama}`}
                        checked={selected.has(k.id)}
                        onChange={() => toggleSelect(k.id)}
                        className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                      />
                    </TableCell>
                    <TableCell className="font-semibold px-4 text-sm">{k.nama}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{k.waliNama ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">{k.jumlahSiswa} siswa</TableCell>
                    <TableCell className="text-right px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-md"
                          onClick={() => setEdit(k)}
                          title="Ubah"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-md"
                          onClick={() => hapus(k)}
                          disabled={pending}
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked View */}
          <div className="block sm:hidden border border-border rounded-md bg-card divide-y divide-border overflow-hidden">
            {daftar.map((k) => (
              <div key={k.id} className="p-3 flex items-center justify-between gap-3 bg-card">
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    aria-label={`Pilih ${k.nama}`}
                    checked={selected.has(k.id)}
                    onChange={() => toggleSelect(k.id)}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[color:var(--primary)]"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-sm truncate">{k.nama}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {k.waliNama ?? "Tanpa wali"} · {k.jumlahSiswa} siswa
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-muted-foreground rounded-md"
                    onClick={() => setEdit(k)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-md"
                    onClick={() => hapus(k)}
                    disabled={pending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {edit ? (
        <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
          <DialogContent className="max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">Ubah kelas</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">{edit.nama}</DialogDescription>
            </DialogHeader>
            <KelasForm
              action={ubahKelas}
              opsiWali={opsiWali}
              awal={edit}
              submitLabel="Simpan"
              onDone={() => setEdit(null)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}
