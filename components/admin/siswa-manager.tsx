"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronLeft,
  History,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";

import {
  buatSiswa,
  ubahSiswa,
  hapusSiswa,
  hapusSiswaBanyak,
  ubahAktifSiswaBanyak,
} from "@/lib/actions/siswa";
import type { SiswaRow } from "@/lib/db/queries/siswa";
import type { Opsi } from "@/components/form-select";
import { SiswaForm } from "@/components/admin/siswa-form";
import { ImportSiswaDialog } from "@/components/admin/import-siswa-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function SiswaManager({
  daftar,
  opsiKelas,
  adaTahunAktif,
}: {
  daftar: SiswaRow[];
  opsiKelas: Opsi[];
  adaTahunAktif: boolean;
}) {
  const [kelasDipilih, setKelasDipilih] = useState<string | null>(null);
  const [tambahOpen, setTambahOpen] = useState(false);
  const [edit, setEdit] = useState<SiswaRow | null>(null);
  const [q, setQ] = useState("");
  const [pending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const terfilter = useMemo(() => {
    if (!kelasDipilih) return [];
    const kelasSiswa = daftar.filter((s) => s.kelasId === kelasDipilih);
    const key = q.trim().toLowerCase();
    if (!key) return kelasSiswa;
    return kelasSiswa.filter(
      (s) =>
        s.nama.toLowerCase().includes(key) ||
        (s.nisn ?? "").toLowerCase().includes(key)
    );
  }, [daftar, kelasDipilih, q]);

  const grup = useMemo(() => {
    if (!kelasDipilih) return [];
    const kelasAktif = opsiKelas.find((k) => k.value === kelasDipilih);
    const namaKelas = kelasAktif?.label ?? "";
    return [[namaKelas, terfilter]] as const;
  }, [terfilter, kelasDipilih, opsiKelas]);

  function hapus(s: SiswaRow) {
    if (
      !confirm(
        `Hapus siswa ${s.nama}? Seluruh riwayat Rapor Jiwa siswa ini akan ikut terhapus permanen.`
      )
    )
      return;
    startTransition(async () => {
      const res = await hapusSiswa(s.id);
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
      const semuaTerpilih =
        terfilter.length > 0 && terfilter.every((s) => prev.has(s.id));
      const next = new Set(prev);
      for (const s of terfilter) {
        if (semuaTerpilih) next.delete(s.id);
        else next.add(s.id);
      }
      return next;
    });
  }

  function bulkHapus() {
    if (selected.size === 0) return;
    if (
      !confirm(
        `Hapus ${selected.size} siswa terpilih? Seluruh riwayat Rapor Jiwa mereka akan ikut terhapus permanen.`
      )
    )
      return;
    startTransition(async () => {
      const res = await hapusSiswaBanyak(Array.from(selected));
      if (res.ok) toast.success(res.message ?? "Berhasil dihapus.");
      else toast.warning(res.message ?? "Sebagian gagal dihapus.");
      setSelected(new Set());
    });
  }

  function bulkAktif(aktif: boolean) {
    if (selected.size === 0) return;
    startTransition(async () => {
      const res = await ubahAktifSiswaBanyak(Array.from(selected), aktif);
      if (res.ok) toast.success(res.message ?? "Berhasil.");
      else toast.error(res.message ?? "Gagal.");
      setSelected(new Set());
    });
  }

  if (!adaTahunAktif) {
    return (
      <Card className="border-border shadow-none">
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Belum ada tahun ajaran aktif. Aktifkan tahun ajaran & buat kelas
          terlebih dahulu.
        </CardContent>
      </Card>
    );
  }

  if (opsiKelas.length === 0) {
    return (
      <Card className="border-border shadow-none">
        <CardContent className="py-12 text-center text-sm text-muted-foreground">
          Belum ada kelas. Buat kelas dulu sebelum menambah siswa.
        </CardContent>
      </Card>
    );
  }

  if (!kelasDipilih) {
    return (
      <div className="space-y-6">
        <Card className="border border-border/40 bg-card rounded-xl shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-lg space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-1">Pilih Kelas Terlebih Dahulu</h3>
                <p className="text-xs text-muted-foreground">
                  Pilih salah satu kelas di bawah ini untuk melihat daftar siswa, mengedit data, melakukan ekspor/impor, atau menambahkan siswa baru.
                </p>
              </div>

              {/* Styled Dropdown Select for Class Selection */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">Pilih Kelas:</span>
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setKelasDipilih(e.target.value);
                  }}
                  className="h-12 w-64 rounded-xl border border-slate-200 bg-card px-4 text-xs font-bold text-slate-700 outline-none focus:border-primary transition-all cursor-pointer shadow-sm hover:border-slate-300"
                >
                  <option value="" disabled>
                    -- Pilih Kelas --
                  </option>
                  {opsiKelas.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <ImportSiswaDialog kelasNama={opsiKelas.map((k) => k.label)} />
              <Dialog open={tambahOpen} onOpenChange={setTambahOpen}>
                <DialogTrigger render={<Button size="sm" />}>
                  <Plus className="h-4 w-4" />
                  Tambah siswa
                </DialogTrigger>
                <DialogContent className="max-w-[420px]">
                  <DialogHeader>
                    <DialogTitle className="text-base font-semibold">Tambah siswa</DialogTitle>
                    <DialogDescription className="text-xs text-muted-foreground">
                      Tambahkan satu siswa ke kelas.
                    </DialogDescription>
                  </DialogHeader>
                  <SiswaForm
                    action={buatSiswa}
                    opsiKelas={opsiKelas}
                    submitLabel="Tambah siswa"
                    onDone={() => setTambahOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const kelasAktif = opsiKelas.find((k) => k.value === kelasDipilih);

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 bg-card border border-border/40 p-4 rounded-xl shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setKelasDipilih(null);
              setQ("");
              setSelected(new Set());
            }}
            className="h-10 rounded-xl text-xs font-semibold px-4"
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Kembali
          </Button>
          <div className="h-6 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Kelas:</span>
            <select
              value={kelasDipilih}
              onChange={(e) => {
                setKelasDipilih(e.target.value);
                setQ("");
                setSelected(new Set());
              }}
              className="h-10 rounded-xl border border-slate-200 bg-card px-3 text-xs font-bold text-slate-700 outline-none focus:border-primary"
            >
              {opsiKelas.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[20rem] justify-end">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Cari siswa kelas ${kelasAktif?.label || ""}…`}
              className="h-10 pl-9.5 rounded-full border-border bg-card text-xs"
            />
          </div>
          <ImportSiswaDialog kelasNama={opsiKelas.map((k) => k.label)} />
          <Dialog open={tambahOpen} onOpenChange={setTambahOpen}>
            <DialogTrigger render={<Button size="sm" />}>
              <Plus className="h-4 w-4" />
              Tambah siswa
            </DialogTrigger>
            <DialogContent className="max-w-[420px]">
              <DialogHeader>
                <DialogTitle className="text-base font-semibold">Tambah siswa</DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Tambahkan satu siswa ke kelas.
                </DialogDescription>
              </DialogHeader>
              <SiswaForm
                action={buatSiswa}
                opsiKelas={opsiKelas}
                kelasDefaultId={kelasDipilih}
                submitLabel="Tambah siswa"
                onDone={() => setTambahOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {grup.length === 0 || terfilter.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-muted-foreground bg-card rounded-md border border-border">
          <UserRound className="h-5 w-5 mb-2 text-muted-foreground" />
          <p className="text-foreground text-sm font-medium mb-1">
            {q ? "Tidak ada siswa yang cocok." : "Belum ada siswa."}
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            {q ? "Coba kata kunci pencarian yang lain." : "Tambahkan siswa pertama ke kelas ini."}
          </p>
          {!q && (
            <Button size="sm" onClick={() => setTambahOpen(true)}>
              <Plus className="h-4 w-4" /> Tambah siswa
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {selected.size > 0 ? (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5">
              <span className="text-xs font-semibold text-foreground tabular-nums">
                {selected.size} siswa dipilih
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
          {grup.map(([kelasNama, list]) => (
            <div key={kelasNama} className="space-y-2">
              <div className="flex items-baseline gap-2">
                <h2 className="text-sm font-semibold text-foreground">
                  {kelasNama}
                </h2>
                <span className="text-xs text-muted-foreground tabular-nums">({list.length} siswa)</span>
              </div>

              {/* Desktop Table View */}
              <div className="hidden sm:block border border-border/40 shadow-sm rounded-lg bg-card overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10 px-4">
                        <input
                          type="checkbox"
                          aria-label="Pilih semua"
                          checked={
                            terfilter.length > 0 &&
                            terfilter.every((s) => selected.has(s.id))
                          }
                          onChange={toggleSelectAll}
                          className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                        />
                      </TableHead>
                      <TableHead className="px-4">Nama</TableHead>
                      <TableHead>NISN</TableHead>
                      <TableHead>L/P</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right px-4 w-[120px]">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.map((s) => (
                      <TableRow key={s.id} className="h-11">
                        <TableCell className="px-4">
                          <input
                            type="checkbox"
                            aria-label={`Pilih ${s.nama}`}
                            checked={selected.has(s.id)}
                            onChange={() => toggleSelect(s.id)}
                            className="h-4 w-4 rounded border-slate-300 accent-[color:var(--primary)]"
                          />
                        </TableCell>
                        <TableCell className="font-semibold px-4 text-sm">
                          {s.nama}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-xs">{s.nisn ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-xs">{s.jenisKelamin ?? "—"}</TableCell>
                        <TableCell>
                          {s.aktif ? (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-success font-medium">
                              ● Aktif
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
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
                              nativeButton={false}
                              render={<Link href={`/siswa/${s.id}`} />}
                              title="Lihat riwayat"
                            >
                              <History className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-md"
                              onClick={() => setEdit(s)}
                              title="Ubah"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-md"
                              onClick={() => hapus(s)}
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
                {list.map((s) => (
                  <div key={s.id} className="p-3 flex items-center justify-between gap-3 bg-card">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        aria-label={`Pilih ${s.nama}`}
                        checked={selected.has(s.id)}
                        onChange={() => toggleSelect(s.id)}
                        className="h-4 w-4 shrink-0 rounded border-slate-300 accent-[color:var(--primary)]"
                      />
                      <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm truncate">
                        {s.nama}
                        {!s.aktif && <span className="text-[10px] text-muted-foreground ml-1.5">(nonaktif)</span>}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {s.nisn ? `NISN ${s.nisn}` : "NISN —"}
                        {s.jenisKelamin ? ` · ${s.jenisKelamin === "L" ? "Laki-laki" : "Perempuan"}` : ""}
                      </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 w-8 text-muted-foreground rounded-md"
                        nativeButton={false}
                        render={<Link href={`/siswa/${s.id}`} />}
                      >
                        <History className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 w-8 text-muted-foreground rounded-md"
                        onClick={() => setEdit(s)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive rounded-md"
                        onClick={() => hapus(s)}
                        disabled={pending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {edit ? (
        <Dialog open={!!edit} onOpenChange={(v) => !v && setEdit(null)}>
          <DialogContent className="max-w-[420px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">Ubah siswa</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">{edit.nama}</DialogDescription>
            </DialogHeader>
            <SiswaForm
              action={ubahSiswa}
              opsiKelas={opsiKelas}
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
