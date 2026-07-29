"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import {
  KeyRound,
  Loader2,
  Pencil,
  UserPlus,
  Users,
} from "lucide-react";

import {
  buatGuru,
  ubahGuru,
  resetPasswordGuru,
  ubahAktifGuruBanyak,
} from "@/lib/actions/guru";
import type { FormState } from "@/lib/actions/util";
import type { GuruRow } from "@/lib/db/queries/guru";
import { useActionToast } from "@/components/use-action-toast";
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
} from "@/components/ui/dialog";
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

function Err({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-xs text-destructive">{msg}</p>;
}

export function GuruManager({ daftar }: { daftar: GuruRow[] }) {
  const [tambahOpen, setTambahOpen] = useState(false);
  const [edit, setEdit] = useState<GuruRow | null>(null);
  const [reset, setReset] = useState<GuruRow | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();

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
      const semuaTerpilih = daftar.length > 0 && daftar.every((g) => prev.has(g.id));
      const next = new Set(prev);
      for (const g of daftar) {
        if (semuaTerpilih) next.delete(g.id);
        else next.add(g.id);
      }
      return next;
    });
  }

  function bulkAktif(aktif: boolean) {
    if (selected.size === 0) return;
    startTransition(async () => {
      const res = await ubahAktifGuruBanyak(Array.from(selected), aktif);
      if (res.ok) toast.success(res.message ?? "Berhasil.");
      else toast.error(res.message ?? "Gagal.");
      setSelected(new Set());
    });
  }

  // States for form actions
  const [tambahState, tambahAction] = useActionState<FormState, FormData>(buatGuru, {});
  useActionToast(tambahState, () => setTambahOpen(false));

  const [editState, editAction] = useActionState<FormState, FormData>(ubahGuru, {});
  const [aktif, setAktif] = useState(true);
  useEffect(() => {
    if (edit) setAktif(edit.aktif);
  }, [edit]);
  useActionToast(editState, () => setEdit(null));

  const [resetState, resetAction] = useActionState<FormState, FormData>(resetPasswordGuru, {});
  useActionToast(resetState, () => setReset(null));

  const eTambah = tambahState.errors ?? {};
  const eEdit = editState.errors ?? {};
  const eReset = resetState.errors ?? {};

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button size="sm" onClick={() => setTambahOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Tambah wali kelas
        </Button>
      </div>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-muted-foreground bg-card rounded-lg border border-border/40 shadow-sm">
          <Users className="h-5 w-5 mb-2 text-muted-foreground" />
          <p className="mb-4 text-foreground text-sm">Belum ada akun wali kelas.</p>
          <Button size="sm" onClick={() => setTambahOpen(true)}>
            <UserPlus className="h-4 w-4" /> Tambah wali kelas
          </Button>
        </div>
      ) : (
        <>
          {selected.size > 0 ? (
            <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5">
              <span className="text-xs font-semibold text-foreground tabular-nums">
                {selected.size} guru dipilih
              </span>
              <div className="flex-1" />
              <Button
                size="sm"
                variant="outline"
                className="h-8 rounded-md text-xs"
                disabled={pending}
                onClick={() => bulkAktif(true)}
              >
                Aktifkan
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-8 rounded-md text-xs"
                disabled={pending}
                onClick={() => bulkAktif(false)}
              >
                Nonaktifkan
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
                      checked={daftar.length > 0 && daftar.every((g) => selected.has(g.id))}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                    />
                  </TableHead>
                  <TableHead className="px-4">Nama Lengkap</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Kelas Diampu</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right px-4 w-[100px]">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daftar.map((g) => (
                  <TableRow key={g.id} className="h-11">
                    <TableCell className="px-4">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${g.nama}`}
                        checked={selected.has(g.id)}
                        onChange={() => toggleSelect(g.id)}
                        className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                      />
                    </TableCell>
                    <TableCell className="font-semibold px-4 text-sm">{g.nama}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">@{g.username}</TableCell>
                    <TableCell className="text-muted-foreground text-xs">
                      {g.kelasDiampu.length ? g.kelasDiampu.join(", ") : "—"}
                    </TableCell>
                    <TableCell>
                      {g.aktif ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-success font-medium">
                          ● Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          ○ Nonaktif
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-md"
                          onClick={() => setEdit(g)}
                          title="Ubah data"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-md"
                          onClick={() => setReset(g)}
                          title="Ganti sandi"
                        >
                          <KeyRound className="h-4 w-4" />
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
            {daftar.map((g) => (
              <div key={g.id} className="p-3 flex items-center justify-between gap-3 bg-card">
                <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  aria-label={`Pilih ${g.nama}`}
                  checked={selected.has(g.id)}
                  onChange={() => toggleSelect(g.id)}
                  className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[color:var(--primary)]"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-semibold text-foreground text-sm truncate">{g.nama}</p>
                    {!g.aktif && (
                      <span className="text-[10px] text-muted-foreground">○ Nonaktif</span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    @{g.username} · {g.kelasDiampu.length ? g.kelasDiampu.join(", ") : "Belum mengampu"}
                  </p>
                </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-muted-foreground rounded-md"
                    onClick={() => setEdit(g)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-muted-foreground rounded-md"
                    onClick={() => setReset(g)}
                  >
                    <KeyRound className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Dialog Tambah */}
      <Dialog open={tambahOpen} onOpenChange={setTambahOpen}>
        <DialogContent className="max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Tambah wali kelas</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Buat akun untuk guru wali kelas beserta kata sandi awal.
            </DialogDescription>
          </DialogHeader>
          <form action={tambahAction} className="grid gap-4 mt-2">
            <div className="grid gap-1.5">
              <Label htmlFor="g-nama" className="text-[13px] font-medium text-foreground">Nama lengkap</Label>
              <Input
                id="g-nama"
                name="nama"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                placeholder="mis. Budi Santoso, S.Pd."
              />
              <Err msg={eTambah.nama} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="g-username" className="text-[13px] font-medium text-foreground">Nama pengguna</Label>
              <Input
                id="g-username"
                name="username"
                autoCapitalize="none"
                placeholder="mis. budi.santoso"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
              />
              <Err msg={eTambah.username} />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="g-password" className="text-[13px] font-medium text-foreground">Kata sandi awal</Label>
              <Input
                id="g-password"
                name="password"
                type="text"
                placeholder="Minimal 6 karakter"
                className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
              />
              <Err msg={eTambah.password} />
            </div>
            <DialogFooter className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setTambahOpen(false)} className="h-9 rounded-md text-xs">
                Batal
              </Button>
              <Kirim label="Buat akun" />
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit */}
      {edit && (
        <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
          <DialogContent className="max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">Ubah data guru</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">@{edit.username}</DialogDescription>
            </DialogHeader>
            <form action={editAction} className="grid gap-4 mt-2">
              <input type="hidden" name="id" value={edit.id} />
              <input type="hidden" name="aktif" value={aktif ? "true" : "false"} />
              <div className="grid gap-1.5">
                <Label htmlFor="e-nama" className="text-[13px] font-medium text-foreground">Nama lengkap</Label>
                <Input
                  id="e-nama"
                  name="nama"
                  defaultValue={edit.nama}
                  className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                />
                <Err msg={eEdit.nama} />
              </div>
              <label className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3 bg-slate-50/20 shadow-none">
                <span className="text-xs font-semibold text-foreground">Akun aktif</span>
                <input
                  type="checkbox"
                  checked={aktif}
                  onChange={(ev) => setAktif(ev.target.checked)}
                  className="h-5 w-5 rounded border-slate-300 text-primary focus:ring-primary/20 accent-[color:var(--primary)]"
                />
              </label>
              <DialogFooter className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEdit(null)} className="h-9 rounded-md text-xs">
                  Batal
                </Button>
                <Kirim label="Simpan" />
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}

      {/* Dialog Reset Password */}
      {reset && (
        <Dialog open={!!reset} onOpenChange={(v) => !v && setReset(null)}>
          <DialogContent className="max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">Ganti kata sandi</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Kata sandi baru untuk {reset.nama}.
              </DialogDescription>
            </DialogHeader>
            <form action={resetAction} className="grid gap-4 mt-2">
              <input type="hidden" name="id" value={reset.id} />
              <div className="grid gap-1.5">
                <Label htmlFor="r-password" className="text-[13px] font-medium text-foreground">Kata sandi baru</Label>
                <Input
                  id="r-password"
                  name="password"
                  type="text"
                  placeholder="Minimal 6 karakter"
                  className="h-10 rounded-md border border-slate-200 bg-slate-50/50 text-sm focus-visible:bg-white focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20"
                />
                <Err msg={eReset.password} />
              </div>
              <DialogFooter className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setReset(null)} className="h-9 rounded-md text-xs">
                  Batal
                </Button>
                <Kirim label="Simpan sandi" />
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
