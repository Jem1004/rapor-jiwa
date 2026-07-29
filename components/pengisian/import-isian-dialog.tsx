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
  importIsianRapor,
  type ImportIsianResult,
  type ImportIsianRow,
} from "@/lib/actions/rapor";
import {
  MIN_MOMEN,
  MIN_TEKS_POSITIF,
  MIN_ELEMEN,
  MAX_ELEMEN,
  namaBulan,
  type ElemenInfo,
} from "@/lib/domain";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export type SiswaImport = { id: string; nama: string; nisn: string | null };

const KOL_NISN = "NISN";
const KOL_NAMA = "Nama Siswa";
const KOL_MOMEN = "Momen Spesifik Bulan Ini";

function norm(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function normNama(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

type KolomElemen = { kode: string; field: "positif" | "dukungan" };

/** Peta header berkas → kolom yang dikenali. */
function bacaHeader(keys: string[], elemen: ElemenInfo[]) {
  const lookup = new Map<string, KolomElemen>();
  for (const el of elemen) {
    for (const basis of new Set([norm(el.label), norm(el.kode)])) {
      lookup.set(`${basis}positif`, { kode: el.kode, field: "positif" });
      lookup.set(`${basis}dukungan`, { kode: el.kode, field: "dukungan" });
    }
  }

  let kNisn = "";
  let kNama = "";
  let kMomen = "";
  const kElemen: { header: string; kol: KolomElemen }[] = [];

  for (const key of keys) {
    const nk = norm(key);
    const el = lookup.get(nk);
    if (el) {
      kElemen.push({ header: key, kol: el });
      continue;
    }
    if (!kNisn && nk.includes("nisn")) kNisn = key;
    else if (!kMomen && nk.includes("momen")) kMomen = key;
    else if (!kNama && nk.includes("nama")) kNama = key;
  }

  return { kNisn, kNama, kMomen, kElemen };
}

type Pratinjau = ImportIsianRow & {
  cocok: boolean;
  pesan: string;
  akanFinal: boolean;
};

export function ImportIsianDialog({
  kelasId,
  kelasNama,
  bulan,
  tahun,
  siswa,
  elemen,
  kodeDefault,
}: {
  kelasId: string;
  kelasNama: string;
  bulan: number;
  tahun: number;
  siswa: SiswaImport[];
  /** Semua elemen yang dikenali saat membaca berkas (termasuk yang nonaktif). */
  elemen: ElemenInfo[];
  /** Elemen yang tercentang secara bawaan di templat (yang masih bisa dipilih). */
  kodeDefault: string[];
}) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<Pratinjau[]>([]);
  const [fileName, setFileName] = useState("");
  const [tandaiFinal, setTandaiFinal] = useState(false);
  const [result, setResult] = useState<ImportIsianResult | null>(null);
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  // Kolom elemen yang ikut di templat. Elemen nonaktif (hanya muncul karena
  // dipakai entri lama) tidak tercentang secara bawaan.
  const [kolomTerpilih, setKolomTerpilih] = useState<Set<string>>(
    () => new Set(kodeDefault)
  );

  function toggleKolom(kode: string) {
    setKolomTerpilih((prev) => {
      const next = new Set(prev);
      if (next.has(kode)) next.delete(kode);
      else next.add(kode);
      return next;
    });
  }

  const periode = `${namaBulan(bulan)} ${tahun}`;

  const indeks = useMemo(() => {
    const byNisn = new Map<string, string>();
    const byNama = new Map<string, string[]>();
    for (const s of siswa) {
      if (s.nisn?.trim()) byNisn.set(s.nisn.trim(), s.id);
      const k = normNama(s.nama);
      byNama.set(k, [...(byNama.get(k) ?? []), s.id]);
    }
    return { byNisn, byNama };
  }, [siswa]);

  const validCount = rows.filter((r) => r.cocok).length;
  const finalCount = rows.filter((r) => r.cocok && r.akanFinal).length;

  function periksa(r: ImportIsianRow): {
    cocok: boolean;
    pesan: string;
    akanFinal: boolean;
  } {
    const nisn = r.nisn.trim();
    let id = nisn ? indeks.byNisn.get(nisn) : undefined;
    if (!id) {
      const kandidat = indeks.byNama.get(normNama(r.nama));
      if (kandidat && kandidat.length > 1) {
        return {
          cocok: false,
          pesan: "Nama ganda — isi NISN",
          akanFinal: false,
        };
      }
      id = kandidat?.[0];
    }
    if (!id) {
      return { cocok: false, pesan: "Siswa tidak ada di kelas ini", akanFinal: false };
    }
    if (r.items.length > MAX_ELEMEN) {
      return {
        cocok: false,
        pesan: `Lebih dari ${MAX_ELEMEN} elemen`,
        akanFinal: false,
      };
    }

    const lengkap =
      r.momen.length >= MIN_MOMEN &&
      r.items.length >= MIN_ELEMEN &&
      r.items.every((it) => it.positif.length >= MIN_TEKS_POSITIF);

    return {
      cocok: true,
      pesan: lengkap ? "Lengkap" : "Tersimpan sebagai draf",
      akanFinal: lengkap,
    };
  }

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
      if (json.length === 0) {
        toast.error("Berkas kosong.");
        return;
      }

      const { kNisn, kNama, kMomen, kElemen } = bacaHeader(
        Object.keys(json[0]),
        elemen
      );
      if (!kNama && !kNisn) {
        toast.error(
          "Kolom nama/NISN tidak ditemukan. Gunakan templat yang diunduh dari sini."
        );
        return;
      }
      if (kElemen.length === 0 && !kMomen) {
        toast.error("Tidak ada kolom isian yang dikenali di berkas ini.");
        return;
      }

      const teks = (o: Record<string, unknown>, k: string) =>
        k && o[k] != null ? String(o[k]).trim() : "";

      const parsed: Pratinjau[] = [];
      json.forEach((o, i) => {
        const perElemen = new Map<string, { positif: string; dukungan: string }>();
        for (const { header, kol } of kElemen) {
          const v = teks(o, header);
          if (!v) continue;
          const cur = perElemen.get(kol.kode) ?? { positif: "", dukungan: "" };
          cur[kol.field] = v;
          perElemen.set(kol.kode, cur);
        }

        const row: ImportIsianRow = {
          baris: i + 2, // +2: baris 1 = header pada berkas
          nisn: teks(o, kNisn),
          nama: teks(o, kNama),
          momen: teks(o, kMomen),
          items: [...perElemen.entries()].map(([kode, v]) => ({
            elemen: kode,
            positif: v.positif,
            dukungan: v.dukungan,
          })),
        };

        // Baris tanpa isian apa pun tidak perlu ditampilkan/dikirim.
        if (!row.momen && row.items.length === 0) return;
        parsed.push({ ...row, ...periksa(row) });
      });

      if (parsed.length === 0) {
        toast.error("Belum ada isian terisi pada berkas ini.");
        return;
      }
      setRows(parsed);
    } catch {
      toast.error("Gagal membaca berkas. Pastikan format .xlsx atau .csv.");
    }
  }

  function kirim() {
    startTransition(async () => {
      const res = await importIsianRapor(
        kelasId,
        bulan,
        tahun,
        rows.map(({ baris, nisn, nama, momen, items }) => ({
          baris,
          nisn,
          nama,
          momen,
          items,
        })),
        tandaiFinal
      );
      setResult(res);
      if (res.ok) toast.success(res.message);
      else if (res.tersimpan) toast.warning(res.message);
      else toast.error(res.message ?? "Gagal mengimpor.");
    });
  }

  function reset() {
    setRows([]);
    setFileName("");
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function unduhTemplat() {
    const kolom = elemen.filter((el) => kolomTerpilih.has(el.kode));

    const header: Record<string, string> = {
      [KOL_NISN]: "",
      [KOL_NAMA]: "",
      [KOL_MOMEN]: "",
    };
    for (const el of kolom) {
      header[`${el.label} - Positif`] = "";
      header[`${el.label} - Dukungan`] = "";
    }

    const data = siswa.map((s) => ({
      ...header,
      [KOL_NISN]: s.nisn ?? "",
      [KOL_NAMA]: s.nama,
    }));

    const ws = XLSX.utils.json_to_sheet(
      data.length > 0 ? data : [header]
    );
    ws["!cols"] = [
      { wch: 14 },
      { wch: 28 },
      { wch: 46 },
      ...kolom.flatMap(() => [{ wch: 42 }, { wch: 42 }]),
    ];

    const petunjuk = XLSX.utils.aoa_to_sheet([
      ["Petunjuk pengisian Rapor Jiwa lewat Excel"],
      [],
      [`Kelas: ${kelasNama}`],
      [`Periode: ${periode}`],
      [`Kolom elemen di templat ini: ${kolom.map((e) => e.label).join(", ") || "(tidak ada)"}`],
      [],
      ["1.", "Isi pada lembar pertama (Isian). Satu baris = satu siswa."],
      ["2.", "Jangan mengubah baris header dan jangan menghapus kolom NISN / Nama Siswa."],
      ["3.", `Pilih ${MIN_ELEMEN}–${MAX_ELEMEN} elemen yang paling relevan per siswa — cukup isi kolom elemen itu saja, sisanya biarkan kosong.`],
      ["4.", `Kolom "- Positif" wajib minimal ${MIN_TEKS_POSITIF} karakter bila elemennya dipakai. Kolom "- Dukungan" opsional.`],
      ["5.", `Kolom Momen Spesifik wajib minimal ${MIN_MOMEN} karakter agar entri bisa final.`],
      ["6.", "Baris siswa yang dibiarkan kosong seluruhnya akan dilewati — tidak menimpa data."],
      ["7.", "Entri yang sudah berstatus final tidak akan ditimpa. Kembalikan ke draf dulu bila ingin diubah."],
      ["8.", "Butuh elemen lain? Unduh templat baru dengan kolom yang berbeda, atau tambahkan sendiri kolom berjudul \"<Nama Elemen> - Positif\" / \"- Dukungan\" — sistem mengenali kolom dari judulnya."],
      [],
      ["Catatan:", "Tulislah dengan kalimat Anda sendiri, seperti sedang berbicara langsung dengan siswa — mendukung, bukan menghakimi."],
    ]);
    petunjuk["!cols"] = [{ wch: 10 }, { wch: 110 }];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Isian");
    XLSX.utils.book_append_sheet(wb, petunjuk, "Petunjuk");
    XLSX.writeFile(
      wb,
      `isian_rapor_${kelasNama.replace(/\s+/g, "_")}_${namaBulan(bulan)}_${tahun}.xlsx`
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) reset();
      }}
    >
      <DialogTrigger
        render={<Button variant="outline" className="h-10 rounded-md text-xs" />}
      >
        <Upload className="h-4 w-4" />
        Import isian
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">
            Import isian Rapor Jiwa
          </DialogTitle>
          <div className="text-xs text-muted-foreground">
            <p>
              Mengisi <b>{kelasNama}</b> periode <b>{periode}</b>. Unduh templat
              berisi daftar siswa kelas ini, isi di Excel, lalu unggah kembali.
              Isi tetap tulisan asli Anda — sistem tidak menuliskannya.
            </p>
          </div>
        </DialogHeader>

        {!result ? (
          <div className="rounded-md border border-border bg-muted/20 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Kolom elemen di templat · {kolomTerpilih.size} dipilih
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setKolomTerpilih(new Set(elemen.map((e) => e.kode)))
                  }
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Pilih semua
                </button>
                <button
                  type="button"
                  onClick={() => setKolomTerpilih(new Set())}
                  className="text-[11px] font-semibold text-muted-foreground hover:underline cursor-pointer"
                >
                  Kosongkan
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {elemen.map((el) => {
                const aktif = kolomTerpilih.has(el.kode);
                return (
                  <label
                    key={el.kode}
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                      aktif
                        ? "border-primary/40 bg-primary/5 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-slate-300"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={aktif}
                      onChange={() => toggleKolom(el.kode)}
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-[color:var(--primary)]"
                    />
                    {el.label}
                    {el.kustom ? (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground/70">
                        kustom
                      </span>
                    ) : null}
                  </label>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={unduhTemplat}
                disabled={kolomTerpilih.size === 0}
                className={cn(
                  "inline-flex items-center gap-1 text-[11px] font-bold",
                  kolomTerpilih.size === 0
                    ? "cursor-not-allowed text-muted-foreground/50"
                    : "cursor-pointer text-success hover:underline"
                )}
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                Unduh templat ({siswa.length} siswa · {kolomTerpilih.size} elemen)
              </button>
              <span className="text-[11px] text-muted-foreground">
                {kolomTerpilih.size === 0
                  ? "Pilih minimal satu elemen."
                  : "Kolom lain tetap dikenali bila Anda menambahkannya sendiri."}
              </span>
            </div>
          </div>
        ) : null}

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
              Pilih berkas
            </Button>
            {fileName ? (
              <span className="text-xs text-muted-foreground">{fileName}</span>
            ) : null}
          </div>

          {rows.length > 0 && !result ? (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-border bg-muted text-foreground font-semibold">
                  {rows.length} baris terisi
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded border border-success/30 bg-success/5 text-success font-semibold">
                  {validCount} siap disimpan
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
                      <th className="px-3 py-2 font-medium">Elemen</th>
                      <th className="px-3 py-2 font-medium">Momen</th>
                      <th className="px-3 py-2 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.baris} className="border-t border-border/70 h-9">
                        <td className="px-3 py-2 text-muted-foreground tabular-nums">
                          {r.baris}
                        </td>
                        <td className="px-3 py-2 font-medium">
                          {r.nama || r.nisn || "—"}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground tabular-nums">
                          {r.items.length}
                        </td>
                        <td className="px-3 py-2 text-muted-foreground tabular-nums">
                          {r.momen.length}/{MIN_MOMEN}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={
                              r.cocok
                                ? r.akanFinal
                                  ? "text-success font-medium"
                                  : "text-muted-foreground font-medium"
                                : "text-destructive font-medium"
                            }
                          >
                            {r.pesan}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <label className="flex items-start gap-2.5 rounded-md border border-border bg-muted/20 px-3 py-2.5 text-xs">
                <input
                  type="checkbox"
                  checked={tandaiFinal}
                  onChange={(e) => setTandaiFinal(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-[color:var(--primary)]"
                />
                <span>
                  <span className="font-semibold text-foreground">
                    Langsung tandai final bila isiannya lengkap
                  </span>
                  <span className="block text-muted-foreground mt-0.5">
                    {finalCount > 0
                      ? `${finalCount} dari ${validCount} baris memenuhi syarat final.`
                      : "Belum ada baris yang memenuhi syarat final."}{" "}
                    Sisanya tetap tersimpan sebagai draf.
                  </span>
                </span>
              </label>

              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={reset}
                  className="h-9 rounded-md text-xs"
                >
                  Batal
                </Button>
                <Button
                  size="sm"
                  onClick={kirim}
                  disabled={pending || validCount === 0}
                  className="h-9 rounded-md text-xs"
                >
                  {pending ? (
                    <Loader2 className="animate-spin h-3.5 w-3.5 mr-1" />
                  ) : (
                    <Upload className="h-3.5 w-3.5 mr-1" />
                  )}
                  Import {validCount} isian
                </Button>
              </div>
            </>
          ) : null}

          {result ? (
            <div className="grid gap-3">
              <div className="flex items-center gap-2 rounded-md border border-success/30 bg-success/5 px-4 py-3 text-xs text-success font-medium">
                <CheckCircle2 className="h-4 w-4" />
                {result.tersimpan ?? 0} isian tersimpan
                {result.jadiFinal ? `, ${result.jadiFinal} langsung final` : ""}.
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={reset}
                  className="h-9 rounded-md text-xs"
                >
                  Import lagi
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setOpen(false);
                    // Muat ulang agar isian hasil impor tampil di layar.
                    window.location.reload();
                  }}
                  className="h-9 rounded-md text-xs"
                >
                  Selesai
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
