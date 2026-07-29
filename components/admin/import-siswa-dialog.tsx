"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import * as XLSX from "xlsx";
import { toast } from "sonner";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
} from "lucide-react";

import {
  importSiswa,
  type ImportResult,
  type ImportRowInput,
} from "@/lib/actions/siswa";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ParsedRow = ImportRowInput & { _baris: number };

// Buang semua karakter selain huruf/angka (spasi, underscore, tanda kurung,
// garis miring, dst.) agar header deskriptif seperti "Nama Siswa" atau
// "Jenis Kelamin (L/P)" tetap bisa dikenali, bukan hanya header polos.
function normKey(k: string): string {
  return k.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function mapRow(obj: Record<string, unknown>): ImportRowInput {
  const out: ImportRowInput = {};
  for (const [key, val] of Object.entries(obj)) {
    const nk = normKey(key);
    const v = val == null ? "" : String(val).trim();
    if (nk.includes("kelamin") || nk === "jk" || nk.includes("gender") || nk === "lp") {
      out.jenisKelamin = v;
    } else if (nk.includes("nisn")) {
      out.nisn = v;
    } else if (nk.includes("nama")) {
      out.nama = v;
    } else if (nk.includes("kelas")) {
      out.kelas = v;
    }
  }
  return out;
}

export function ImportSiswaDialog({
  kelasNama,
}: {
  kelasNama: string[];
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const kelasSet = useMemo(
    () => new Set(kelasNama.map((k) => k.trim().toLowerCase())),
    [kelasNama]
  );

  function cekBaris(r: ParsedRow): string | null {
    if (!r.nama || !r.nama.trim()) return "Nama kosong";
    if (!r.kelas || !r.kelas.trim()) return "Kelas kosong";
    if (!kelasSet.has(r.kelas.trim().toLowerCase()))
      return `Kelas "${r.kelas}" tidak ada`;
    return null;
  }

  const validCount = useMemo(
    () => rows.filter((r) => cekBaris(r) === null).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, kelasSet]
  );

  async function onFile(file: File) {
    setResult(null);
    setFileName(file.name);
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });
      const parsed = json
        .map((o, i) => ({ ...mapRow(o), _baris: i + 1 }))
        .filter((r) => r.nama || r.nisn || r.kelas);
      if (parsed.length === 0) {
        toast.error("File kosong atau kolom tidak dikenali.");
        return;
      }
      setRows(parsed);
    } catch {
      toast.error("Gagal membaca file. Pastikan format CSV atau Excel.");
    }
  }

  function kirim() {
    startTransition(async () => {
      const res = await importSiswa(
        rows.map(({ nama, nisn, jenisKelamin, kelas }) => ({
          nama,
          nisn,
          jenisKelamin,
          kelas,
        }))
      );
      setResult(res);
      if (res.ok) toast.success(res.message);
      else if (res.ditambahkan) toast.warning(res.message);
      else toast.error(res.message ?? "Gagal impor.");
    });
  }

  function reset() {
    setRows([]);
    setFileName("");
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function downloadTemplate() {
    const data = [
      {
        "Nama Siswa": "Budi Santoso",
        "NISN": "1234567890",
        "Jenis Kelamin (L/P)": "L",
        "Kelas": kelasNama[0] || "VII-A"
      },
      {
        "Nama Siswa": "Siti Aminah",
        "NISN": "0987654321",
        "Jenis Kelamin (L/P)": "P",
        "Kelas": kelasNama[0] || "VII-A"
      }
    ];
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Siswa");
    XLSX.writeFile(workbook, "template_import_siswa.xlsx");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Upload className="h-4 w-4" />
        Import
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">Import siswa dari CSV / Excel</DialogTitle>
          <div className="text-xs text-muted-foreground space-y-2">
            <p>
              Kolom yang dikenali: <b>nama</b>, <b>nisn</b>,{" "}
              <b>jenis_kelamin</b> (L/P), <b>kelas</b>. Nama kelas harus sama
              persis dengan kelas pada tahun ajaran aktif.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-400">Unduh file contoh untuk memulai:</span>
              <button
                type="button"
                onClick={downloadTemplate}
                className="text-[11px] font-bold text-success hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Download Template Excel (.xlsx)
              </button>
            </div>
          </div>
        </DialogHeader>

        <div className="grid gap-4 mt-2">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={inputRef}
              type="file"
              accept=".csv,.xls,.xlsx,text/csv"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onFile(f);
              }}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              className="h-9 rounded-md text-xs"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Pilih file
            </Button>
            {fileName ? (
              <span className="text-xs text-muted-foreground">{fileName}</span>
            ) : null}
          </div>

          {rows.length > 0 && !result ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-border bg-muted text-foreground font-semibold">
                  {rows.length} baris terbaca
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-success/30 bg-success/5 text-success font-semibold">
                  {validCount} valid
                </span>
                {rows.length - validCount > 0 ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded border border-destructive/30 bg-destructive/5 text-destructive font-semibold">
                    {rows.length - validCount} bermasalah
                  </span>
                ) : null}
              </div>

              <div className="max-h-72 overflow-auto rounded-md border border-border bg-card">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-muted text-muted-foreground border-b border-border z-10">
                    <tr className="text-left h-9">
                      <th className="px-3 py-2 font-medium">#</th>
                      <th className="px-3 py-2 font-medium">Nama</th>
                      <th className="px-3 py-2 font-medium">Kelas</th>
                      <th className="px-3 py-2 font-medium">JK</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const err = cekBaris(r);
                      return (
                        <tr
                          key={r._baris}
                          className="border-t border-border/70 h-9"
                        >
                          <td className="px-3 py-2 text-muted-foreground">
                            {r._baris}
                          </td>
                          <td className="px-3 py-2 font-medium">{r.nama || "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground">{r.kelas || "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground">{r.jenisKelamin || "—"}</td>
                          <td className="px-3 py-2">
                            {err ? (
                              <span className="text-destructive font-medium">
                                {err}
                              </span>
                            ) : (
                              <span className="text-success font-medium">Valid</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button variant="outline" size="sm" onClick={reset} className="h-9 rounded-md text-xs">
                  Batal
                </Button>
                <Button size="sm" onClick={kirim} disabled={pending || validCount === 0} className="h-9 rounded-md text-xs">
                  {pending ? <Loader2 className="animate-spin h-3.5 w-3.5 mr-1" /> : <Upload className="h-3.5 w-3.5 mr-1" />}
                  Import {validCount} siswa
                </Button>
              </div>
            </>
          ) : null}

          {result ? (
            <div className="grid gap-3">
              <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/5 px-4 py-3 text-xs text-success font-medium">
                <CheckCircle2 className="h-4 w-4" />
                {result.ditambahkan ?? 0} siswa berhasil ditambahkan.
              </div>
              {result.gagal && result.gagal.length > 0 ? (
                <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                    {result.gagal.length} baris dilewati:
                  </p>
                  <ul className="grid max-h-52 gap-1 overflow-auto text-xs">
                    {result.gagal.map((g, i) => (
                      <li key={i} className="text-muted-foreground">
                        Baris {g.baris} ({g.nama}): {g.pesan}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={reset} className="h-9 rounded-md text-xs">
                  Import lagi
                </Button>
                <Button size="sm" onClick={() => setOpen(false)} className="h-9 rounded-md text-xs">Selesai</Button>
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
