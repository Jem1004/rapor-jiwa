"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImageIcon, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Batas aman agar muat di body Server Action (limit default 1 MB). */
const MAKS_DATA_URL = 300_000; // ~220 KB biner
const MAKS_FILE = 3 * 1024 * 1024; // 3 MB file mentah
const SISI_MAKS = 256; // px — cukup untuk kop cetak & header

/** Kecilkan gambar di browser lalu kembalikan sebagai data URL PNG. */
async function kompresLogo(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Gambar tidak bisa dibaca."));
      el.src = url;
    });

    const skala = Math.min(1, SISI_MAKS / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * skala));
    const h = Math.max(1, Math.round(img.height * skala));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.");
    ctx.drawImage(img, 0, 0, w, h);

    // PNG menjaga transparansi logo; fallback JPEG bila hasil PNG kebesaran.
    let out = canvas.toDataURL("image/png");
    if (out.length > MAKS_DATA_URL) out = canvas.toDataURL("image/jpeg", 0.85);
    if (out.length > MAKS_DATA_URL)
      throw new Error("Logo terlalu kompleks — gunakan gambar yang lebih sederhana.");
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Pemilih logo sekolah: unggah file → dikecilkan di browser → disimpan
 * sebagai data URL lewat hidden input `logoUrl` (ikut form pengaturan).
 */
export function LogoUpload({ nilaiAwal }: { nilaiAwal: string }) {
  const [nilai, setNilai] = useState(nilaiAwal);
  const [sibuk, setSibuk] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File) {
    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar (PNG/JPG/WebP).");
      return;
    }
    if (file.size > MAKS_FILE) {
      toast.error("Ukuran file maksimal 3 MB.");
      return;
    }
    setSibuk(true);
    try {
      setNilai(await kompresLogo(file));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memproses gambar.");
    } finally {
      setSibuk(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-3">
      <input type="hidden" name="logoUrl" value={nilai} />
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
        }}
      />

      <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-50/50">
        {nilai ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={nilai} alt="Logo sekolah" className="h-full w-full object-contain" />
        ) : (
          <ImageIcon className="h-5 w-5 text-slate-300" />
        )}
      </span>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 rounded-md text-xs"
          onClick={() => inputRef.current?.click()}
          disabled={sibuk}
        >
          <Upload className="h-3.5 w-3.5" />
          {sibuk ? "Memproses…" : nilai ? "Ganti logo" : "Pilih logo"}
        </Button>
        {nilai ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-9 rounded-md text-xs text-destructive hover:text-destructive"
            onClick={() => setNilai("")}
            disabled={sibuk}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus
          </Button>
        ) : null}
      </div>
    </div>
  );
}
