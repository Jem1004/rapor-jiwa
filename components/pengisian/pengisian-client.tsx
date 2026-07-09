"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  CircleDashed,
  Info,
  ListChecks,
  Loader2,
  Lock,
  PenLine,
  Plus,
  Save,
  Search,
  Sparkles,
  Undo2,
} from "lucide-react";

import {
  MIN_ELEMEN,
  MIN_MOMEN,
  MIN_TEKS_POSITIF,
  PENGINGAT_NADA,
  PLACEHOLDER_MOMEN,
  CONTOH_FRAMING,
  namaBulan,
  type ElemenInfo,
} from "@/lib/domain";
import {
  simpanDraft,
  tandaiFinal,
  kembalikanDraft,
} from "@/lib/actions/rapor";
import { buatElemenKustom } from "@/lib/actions/elemen";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type SiswaLite = { id: string; nama: string; jenisKelamin: string | null };
type ItemState = { positif: string; dukungan: string };
type Status = "belum" | "draft" | "final";
type NavFilter = "semua" | Status;
type Editor = {
  status: Status;
  selected: string[];
  texts: Record<string, ItemState>;
  momen: string;
  dirty: boolean;
};

export type EntriAwal = {
  status: "draft" | "final";
  momenSpesifik: string;
  items: { elemen: string; teksPositif: string; teksDukungan: string }[];
};

function inisial(n: string) {
  return n
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function buatEditors(
  siswa: SiswaLite[],
  entri: Record<string, EntriAwal>
): Record<string, Editor> {
  const out: Record<string, Editor> = {};
  for (const s of siswa) {
    const e = entri[s.id];
    if (e) {
      const texts: Record<string, ItemState> = {};
      for (const it of e.items)
        texts[it.elemen] = { positif: it.teksPositif, dukungan: it.teksDukungan };
      out[s.id] = {
        status: e.status,
        selected: e.items.map((i) => i.elemen),
        texts,
        momen: e.momenSpesifik,
        dirty: false,
      };
    } else {
      out[s.id] = {
        status: "belum",
        selected: [],
        texts: {},
        momen: "",
        dirty: false,
      };
    }
  }
  return out;
}

function payload(
  siswaId: string,
  bulan: number,
  tahun: number,
  ed: Editor
) {
  return {
    siswaId,
    bulan,
    tahun,
    momenSpesifik: ed.momen,
    items: ed.selected.map((el) => ({
      elemen: el,
      teksPositif: ed.texts[el]?.positif ?? "",
      teksDukungan: ed.texts[el]?.dukungan ?? "",
    })),
  };
}

function adaIsi(ed: Editor) {
  return ed.selected.length > 0 || ed.momen.trim().length > 0;
}

function StatusDot({ status }: { status: Status }) {
  if (status === "final")
    return <Check className="h-4 w-4 text-success" />;
  if (status === "draft")
    return <PenLine className="h-4 w-4 text-[color:var(--warning)]" />;
  return <CircleDashed className="h-4 w-4 text-muted-foreground/60" />;
}

export function PengisianClient({
  kelasNama,
  bulan,
  tahun,
  siswa,
  entriAwal,
  elemen,
  initialSiswaId,
}: {
  kelasNama: string;
  bulan: number;
  tahun: number;
  siswa: SiswaLite[];
  entriAwal: Record<string, EntriAwal>;
  elemen: ElemenInfo[];
  initialSiswaId?: string;
}) {
  const [editors, setEditors] = useState<Record<string, Editor>>(() =>
    buatEditors(siswa, entriAwal)
  );
  const [daftarElemen, setDaftarElemen] = useState<ElemenInfo[]>(elemen);
  const elemenMap = useMemo(() => {
    const m: Record<string, ElemenInfo> = {};
    for (const e of daftarElemen) m[e.kode] = e;
    return m;
  }, [daftarElemen]);
  const [index, setIndex] = useState(() => {
    if (initialSiswaId) {
      const idx = siswa.findIndex((s) => s.id === initialSiswaId);
      if (idx !== -1) return idx;
    }
    return 0;
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    momen?: string;
    minElemen?: string;
    perElemen: Record<string, string>;
  }>({ perElemen: {} });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [navQ, setNavQ] = useState("");
  const [navFilter, setNavFilter] = useState<NavFilter>("semua");
  const [, startTransition] = useTransition();

  const total = siswa.length;
  const current = siswa[index];
  const ed = current ? editors[current.id] : undefined;

  const ringkas = useMemo(() => {
    let final = 0;
    let draft = 0;
    for (const s of siswa) {
      const st = editors[s.id]?.status;
      if (st === "final") final++;
      else if (st === "draft") draft++;
    }
    return { final, draft };
  }, [siswa, editors]);

  function patch(id: string, next: Partial<Editor>) {
    setEditors((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...next, dirty: true },
    }));
  }

  function toggleElemen(id: string, kode: string) {
    setErrors((e) => ({ ...e, minElemen: undefined }));
    setEditors((prev) => {
      const cur = prev[id];
      const has = cur.selected.includes(kode);
      let selected: string[];
      if (has) selected = cur.selected.filter((k) => k !== kode);
      else {
        if (cur.selected.length >= 5) return prev;
        selected = [...cur.selected, kode];
      }
      return { ...prev, [id]: { ...cur, selected, dirty: true } };
    });
  }

  function tambahElemenBaru(el: ElemenInfo) {
    setDaftarElemen((prev) =>
      prev.some((x) => x.kode === el.kode) ? prev : [...prev, el]
    );
    // Langsung pilihkan untuk siswa yang sedang dibuka (bila masih muat).
    if (current) toggleElemen(current.id, el.kode);
  }

  function setText(
    id: string,
    kode: string,
    field: keyof ItemState,
    val: string
  ) {
    if (field === "positif")
      setErrors((e) => ({
        ...e,
        perElemen: { ...e.perElemen, [kode]: "" },
      }));
    setEditors((prev) => {
      const cur = prev[id];
      const t = cur.texts[kode] ?? { positif: "", dukungan: "" };
      return {
        ...prev,
        [id]: {
          ...cur,
          texts: { ...cur.texts, [kode]: { ...t, [field]: val } },
          dirty: true,
        },
      };
    });
  }

  function autosave(id: string) {
    const e = editors[id];
    if (!e || !e.dirty || e.status === "final" || !adaIsi(e)) return;
    startTransition(async () => {
      const res = await simpanDraft(payload(id, bulan, tahun, e));
      if (res.ok) {
        setEditors((prev) => ({
          ...prev,
          [id]: {
            ...prev[id],
            dirty: false,
            status: prev[id].status === "belum" ? "draft" : prev[id].status,
          },
        }));
      }
    });
  }

  function pindah(ke: number) {
    if (ke < 0 || ke >= total || ke === index) return;
    if (current) autosave(current.id);
    setErrors({ perElemen: {} });
    setIndex(ke);
  }

  function lompat(i: number) {
    setSheetOpen(false);
    pindah(i);
  }

  function simpan() {
    if (!current || !ed) return;
    setSavingId(current.id);
    startTransition(async () => {
      const res = await simpanDraft(payload(current.id, bulan, tahun, ed));
      setSavingId(null);
      if (res.ok) {
        setEditors((prev) => ({
          ...prev,
          [current.id]: {
            ...prev[current.id],
            dirty: false,
            status:
              prev[current.id].status === "belum"
                ? "draft"
                : prev[current.id].status,
          },
        }));
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "Gagal menyimpan.");
      }
    });
  }

  function validasi(e: Editor) {
    const perElemen: Record<string, string> = {};
    let momen: string | undefined;
    let minElemen: string | undefined;
    if (e.momen.trim().length < MIN_MOMEN)
      momen = `Momen spesifik minimal ${MIN_MOMEN} karakter.`;
    if (e.selected.length < MIN_ELEMEN)
      minElemen = `Pilih minimal ${MIN_ELEMEN} elemen.`;
    for (const el of e.selected) {
      const p = (e.texts[el]?.positif ?? "").trim();
      if (p.length < MIN_TEKS_POSITIF)
        perElemen[el] = `Minimal ${MIN_TEKS_POSITIF} karakter.`;
    }
    const ok =
      !momen && !minElemen && Object.keys(perElemen).length === 0;
    return { ok, momen, minElemen, perElemen };
  }

  function finalkan() {
    if (!current || !ed) return;
    const v = validasi(ed);
    if (!v.ok) {
      setErrors({
        momen: v.momen,
        minElemen: v.minElemen,
        perElemen: v.perElemen,
      });
      toast.error("Masih ada bagian wajib yang perlu dilengkapi.");
      return;
    }
    setSavingId(current.id);
    startTransition(async () => {
      const res = await tandaiFinal(payload(current.id, bulan, tahun, ed));
      setSavingId(null);
      if (res.ok) {
        setEditors((prev) => ({
          ...prev,
          [current.id]: { ...prev[current.id], status: "final", dirty: false },
        }));
        setErrors({ perElemen: {} });
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "Gagal menandai final.");
      }
    });
  }

  function bukaKembali() {
    if (!current) return;
    setSavingId(current.id);
    startTransition(async () => {
      const res = await kembalikanDraft(current.id, bulan, tahun);
      setSavingId(null);
      if (res.ok) {
        setEditors((prev) => ({
          ...prev,
          [current.id]: { ...prev[current.id], status: "draft", dirty: false },
        }));
        toast.success(res.message);
      } else {
        toast.error(res.message ?? "Gagal.");
      }
    });
  }

  if (total === 0) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-muted-foreground">
          Belum ada siswa aktif di kelas ini.
        </CardContent>
      </Card>
    );
  }
  if (!current || !ed) return null;

  const isFinal = ed.status === "final";
  const saving = savingId === current.id;

  const navItems = siswa
    .map((s, i) => ({ s, i, st: (editors[s.id]?.status ?? "belum") as Status }))
    .filter(({ s, st }) => {
      if (navFilter !== "semua" && st !== navFilter) return false;
      const q = navQ.trim().toLowerCase();
      return !q || s.nama.toLowerCase().includes(q);
    });

  const jumlahStatus: Record<Status, number> = { belum: 0, draft: 0, final: 0 };
  for (const s of siswa) {
    jumlahStatus[(editors[s.id]?.status ?? "belum") as Status]++;
  }

  const FILTER_OPSI: { nilai: NavFilter; label: string; jumlah: number }[] = [
    { nilai: "semua", label: "Semua", jumlah: total },
    { nilai: "belum", label: "Belum", jumlah: jumlahStatus.belum },
    { nilai: "draft", label: "Draf", jumlah: jumlahStatus.draft },
    { nilai: "final", label: "Final", jumlah: jumlahStatus.final },
  ];

  const NavList = (
    <div className="grid gap-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <Input
          value={navQ}
          onChange={(e) => setNavQ(e.target.value)}
          placeholder="Cari nama siswa…"
          className="h-8 rounded-md border-slate-200 bg-slate-50/50 pl-8 text-xs"
        />
      </div>
      <div className="flex flex-wrap gap-1">
        {FILTER_OPSI.map((f) => (
          <button
            key={f.nilai}
            type="button"
            onClick={() => setNavFilter(f.nilai)}
            className={cn(
              "rounded-md border px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors tabular-nums",
              navFilter === f.nilai
                ? "border-transparent bg-accent text-accent-foreground"
                : "border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700"
            )}
          >
            {f.label} {f.jumlah}
          </button>
        ))}
      </div>
      {navItems.length === 0 ? (
        <p className="px-2 py-4 text-center text-xs text-muted-foreground">
          Tidak ada siswa yang cocok.
        </p>
      ) : (
        <ul className="grid gap-1">
          {navItems.map(({ s, i, st }) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => lompat(i)}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-semibold transition-all rounded-lg",
                  i === index
                    ? "bg-accent text-accent-foreground font-bold"
                    : "text-slate-500 hover:text-accent-foreground hover:bg-accent/40"
                )}
              >
                <StatusDot status={st} />
                <span className="min-w-0 flex-1 truncate">{s.nama}</span>
                <span className="text-xs text-muted-foreground/60 tabular-nums">
                  {i + 1}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem] items-start">
      <div className="grid gap-6">
        {/* Header siswa + navigasi */}
        <Card className="border border-border/40 shadow-sm rounded-lg">
          <CardContent className="flex items-center justify-between gap-3 py-3 px-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-800">
                {inisial(current.nama)}
              </span>
              <div className="min-w-0">
                <Link
                  href={`/siswa/${current.id}`}
                  className="truncate text-base font-bold leading-tight text-foreground hover:text-primary hover:underline block"
                >
                  {current.nama}
                </Link>
                <p className="text-xs text-muted-foreground">
                  Siswa {index + 1} dari {total} · {kelasNama}
                  {saving ? (
                    <span className="ml-2 inline-flex items-center gap-1 text-primary">
                      <Loader2 className="h-3 w-3 animate-spin" /> menyimpan…
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md"
                onClick={() => pindah(index - 1)}
                disabled={index === 0}
                aria-label="Siswa sebelumnya"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded-md"
                onClick={() => pindah(index + 1)}
                disabled={index === total - 1}
                aria-label="Siswa berikutnya"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sheet daftar siswa (mobile) */}
        <div className="lg:hidden">
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={<Button variant="secondary" className="w-full h-9 text-xs" />}
            >
              <ListChecks className="h-4 w-4" />
              Daftar siswa · {ringkas.final} final / {total}
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0" showCloseButton={false}>
              <SheetHeader className="px-4 py-3 border-b border-border">
                <SheetTitle className="text-sm font-semibold">Daftar Siswa</SheetTitle>
              </SheetHeader>
              <div className="overflow-y-auto p-2">{NavList}</div>
            </SheetContent>
          </Sheet>
        </div>

        {isFinal ? (
          <FinalView
            ed={ed}
            elemenMap={elemenMap}
            saving={saving}
            onBuka={bukaKembali}
          />
        ) : (
          <>
            {/* Pengingat nada */}
            <div className="flex gap-2.5 rounded-md border border-border bg-card px-4 py-3 text-xs text-foreground">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-foreground">{PENGINGAT_NADA}</p>
                <p className="mt-1 text-muted-foreground leading-relaxed">
                  Contoh baik: <span className="italic text-foreground">{CONTOH_FRAMING.baik}</span> · Hindari: <span className="italic text-foreground">{CONTOH_FRAMING.hindari}</span>
                </p>
              </div>
            </div>

            <Card className="border-border shadow-none rounded-md">
              <CardContent className="p-5 space-y-6">
                {/* Pilih elemen */}
                <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Pilih 2–5 elemen yang paling relevan bulan ini
              </p>
              <div className="flex flex-wrap gap-2">
                {daftarElemen.map((el) => {
                  const aktif = ed.selected.includes(el.kode);
                  const penuh = ed.selected.length >= 5 && !aktif;
                  return (
                    <button
                      key={el.kode}
                      type="button"
                      onClick={() => toggleElemen(current.id, el.kode)}
                      disabled={penuh}
                      className={cn(
                        "flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all text-left shadow-none",
                        aktif
                          ? "border-transparent bg-[#B2F042] text-[#111827]"
                          : "border-slate-200 bg-slate-50/50 text-slate-600 hover:border-slate-300 hover:bg-slate-100/50",
                        penuh && "cursor-not-allowed opacity-40"
                      )}
                    >
                      <span className={cn(
                        "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors",
                        aktif
                          ? "border-[#111827] bg-[#111827] text-white"
                          : "border-slate-400 bg-white"
                      )}>
                        {aktif ? <Check className="h-3 w-3" /> : null}
                      </span>
                      <span>{el.label}</span>
                      {el.kustom ? (
                        <span className={cn(
                          "text-[9px] font-bold uppercase tracking-wider",
                          aktif ? "text-[#111827]/60" : "text-slate-400"
                        )}>
                          kustom
                        </span>
                      ) : null}
                    </button>
                  );
                })}
                <TambahElemenDialog onDibuat={tambahElemenBaru} />
              </div>
              {errors.minElemen ? (
                <p className="mt-1.5 text-xs text-destructive">
                  {errors.minElemen}
                </p>
              ) : null}
            </div>

            {/* Editor per elemen */}
            {ed.selected.length === 0 ? (
              <div className="border border-dashed border-border rounded-md py-10 text-center text-xs text-muted-foreground bg-card">
                Pilih elemen di atas untuk mulai menulis catatan.
              </div>
            ) : (
              <div className="space-y-4">
                {daftarElemen.filter((el) =>
                  ed.selected.includes(el.kode)
                ).map((el, idx) => {
                  const t = ed.texts[el.kode] ?? { positif: "", dukungan: "" };
                  const lenP = t.positif.trim().length;
                  const errP = errors.perElemen[el.kode];
                  return (
                    <div key={el.kode} className={cn("grid gap-3 pt-4 first:pt-0", idx > 0 && "border-t border-border")}>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground">
                          {el.label}
                          {el.kustom ? (
                            <span className="ml-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground align-middle">
                              kustom
                            </span>
                          ) : null}
                        </h3>
                        {el.deskripsi ? (
                          <p className="text-xs text-muted-foreground">
                            {el.deskripsi}
                          </p>
                        ) : null}
                      </div>
                      <div className="grid gap-1.5">
                        <label className="text-xs font-semibold text-foreground">
                          Hal positif yang menonjol
                          <span className="text-destructive"> *</span>
                        </label>
                        <Textarea
                          value={t.positif}
                          onChange={(e) =>
                            setText(
                              current.id,
                              el.kode,
                              "positif",
                              e.target.value
                            )
                          }
                          placeholder={el.pemanduPositif}
                          rows={3}
                          className={cn(
                            "text-xs rounded-md border-border bg-card",
                            errP && "border-destructive"
                          )}
                        />
                        <div className="flex justify-between text-[11px]">
                          <span className="text-destructive">
                            {errP ?? ""}
                          </span>
                          <span
                            className={cn(
                              "text-muted-foreground tabular-nums",
                              lenP >= MIN_TEKS_POSITIF && "text-success"
                            )}
                          >
                            {lenP}/{MIN_TEKS_POSITIF}
                          </span>
                        </div>
                      </div>
                      <div className="grid gap-1.5">
                        <label className="text-xs font-semibold text-muted-foreground">
                          Hal yang perlu didukung{" "}
                          <span className="font-normal text-muted-foreground/80">(opsional)</span>
                        </label>
                        <Textarea
                          value={t.dukungan}
                          onChange={(e) =>
                            setText(
                              current.id,
                              el.kode,
                              "dukungan",
                              e.target.value
                            )
                          }
                          placeholder={el.pemanduDukungan}
                          rows={2}
                          className="text-xs rounded-md border-border bg-card"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Momen spesifik */}
            <div className="border-t border-border pt-4 mt-2">
              <div className="grid gap-2">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-semibold text-foreground">
                    Momen spesifik bulan ini
                  </h3>
                  <span className="text-destructive">*</span>
                </div>
                <p className="flex items-start gap-1.5 text-xs text-muted-foreground leading-normal">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  Satu kejadian nyata membuat rapor ini terasa personal — inilah
                  bagian yang paling diingat siswa.
                </p>
                <Textarea
                  value={ed.momen}
                  onChange={(e) => {
                    setErrors((x) => ({ ...x, momen: undefined }));
                    patch(current.id, { momen: e.target.value });
                  }}
                  placeholder={PLACEHOLDER_MOMEN}
                  rows={3}
                  className={cn("text-xs rounded-md border-border bg-card", errors.momen && "border-destructive")}
                />
                <div className="flex justify-between text-[11px]">
                  <span className="text-destructive">{errors.momen ?? ""}</span>
                  <span
                    className={cn(
                      "text-muted-foreground tabular-nums",
                      ed.momen.trim().length >= MIN_MOMEN && "text-success"
                    )}
                  >
                    {ed.momen.trim().length}/{MIN_MOMEN}
                  </span>
                </div>
              </div>
            </div>
              </CardContent>
            </Card>

            {/* Aksi */}
            <div className="sticky bottom-4 z-10 flex flex-wrap gap-3 border border-slate-100/50 bg-card/90 backdrop-blur-md p-4 rounded-xl shadow-lg mt-6">
              <Button
                variant="outline"
                size="default"
                onClick={simpan}
                disabled={saving}
                className="flex-1 rounded-md h-10 text-xs font-semibold"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan draf
              </Button>
              <Button
                variant="lime"
                size="default"
                onClick={finalkan}
                disabled={saving}
                className="flex-1 rounded-md h-10 text-xs font-bold"
              >
                <Check className="h-4 w-4" />
                Tandai final
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Sidebar daftar siswa (desktop) */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 border border-border/40 bg-card rounded-lg shadow-sm overflow-hidden">
          <div className="border-b border-slate-100 p-3 bg-slate-50/50">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {namaBulan(bulan)} {tahun} · {ringkas.final} final
            </p>
          </div>
          <div className="max-h-[70vh] overflow-y-auto p-2">{NavList}</div>
        </div>
      </aside>
    </div>
  );
}

function FinalView({
  ed,
  elemenMap,
  saving,
  onBuka,
}: {
  ed: Editor;
  elemenMap: Record<string, ElemenInfo>;
  saving: boolean;
  onBuka: () => void;
}) {
  return (
    <div className="border border-border rounded-md bg-card p-5 flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-md bg-success/10 px-4 py-2.5 text-xs text-success font-medium">
        <Lock className="h-4 w-4 shrink-0" />
        <span>Entri ini sudah final dan siap dicetak.</span>
      </div>

      <div className="grid gap-4">
        {ed.selected.map((kode) => {
          const t = ed.texts[kode];
          return (
            <div key={kode} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                {elemenMap[kode]?.label ?? kode}
              </p>
              <p className="mt-1 text-sm text-foreground leading-relaxed">
                {t?.positif}
                {t?.dukungan ? ` ${t.dukungan}` : ""}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-md border border-border bg-muted/30 px-4 py-3 text-xs">
        <p className="font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          Momen yang kami ingat bulan ini
        </p>
        <p className="text-foreground leading-relaxed italic">{ed.momen}</p>
      </div>

      <div>
        <Button variant="outline" size="sm" className="rounded-md" onClick={onBuka} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Undo2 className="h-4 w-4" />}
          Kembalikan ke draf
        </Button>
      </div>
    </div>
  );
}

function TambahElemenDialog({
  onDibuat,
}: {
  onDibuat: (el: ElemenInfo) => void;
}) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [pemanduPositif, setPemanduPositif] = useState("");
  const [pemanduDukungan, setPemanduDukungan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) {
      setError("Label elemen harus diisi");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await buatElemenKustom({
        label: label.trim(),
        deskripsi: deskripsi.trim(),
        pemanduPositif: pemanduPositif.trim() || undefined,
        pemanduDukungan: pemanduDukungan.trim() || undefined,
      });

      if (!res.ok) {
        setError(res.message || "Gagal membuat elemen");
      } else if (res.elemen) {
        onDibuat(res.elemen);
        setOpen(false);
        // Reset form
        setLabel("");
        setDeskripsi("");
        setPemanduPositif("");
        setPemanduDukungan("");
        toast.success(res.message || "Elemen kustom berhasil dibuat!");
      }
    } catch {
      setError("Terjadi kesalahan sistem.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center rounded-md border-dashed text-xs py-5 mt-2 bg-slate-50/50 hover:bg-slate-50 border-slate-300"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Buat Elemen Kustom Baru
          </Button>
        }
      />
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Buat Elemen Kustom</DialogTitle>
            <DialogDescription>
              Elemen kustom akan muncul di daftar pilihan elemen perhatian rapor siswa Anda.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {error && (
              <div className="text-xs text-destructive bg-destructive/10 px-3 py-2 rounded-md font-medium">
                {error}
              </div>
            )}
            <div className="grid gap-1.5">
              <Label htmlFor="label" className="text-xs font-semibold">Label Elemen <span className="text-destructive">*</span></Label>
              <Input
                id="label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Contoh: Kedisiplinan & Ibadah, dsb."
                className="text-xs"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="deskripsi" className="text-xs font-semibold">Deskripsi Singkat</Label>
              <Input
                id="deskripsi"
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Contoh: Kepatuhan aturan kelas, pelaksanaan ibadah harian"
                className="text-xs"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pemanduPositif" className="text-xs font-semibold">Pertanyaan Pemandu (Positif)</Label>
              <Input
                id="pemanduPositif"
                value={pemanduPositif}
                onChange={(e) => setPemanduPositif(e.target.value)}
                placeholder="Contoh: Momen ketaatan apa yang ia tunjukkan?"
                className="text-xs"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pemanduDukungan" className="text-xs font-semibold">Pertanyaan Pemandu (Dukungan)</Label>
              <Input
                id="pemanduDukungan"
                value={pemanduDukungan}
                onChange={(e) => setPemanduDukungan(e.target.value)}
                placeholder="Contoh: Bagaimana kita bisa mendukung ibadahnya?"
                className="text-xs"
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0 mt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={loading}
              className="text-xs h-9"
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading} className="text-xs h-9">
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" /> : null}
              Buat Elemen
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

