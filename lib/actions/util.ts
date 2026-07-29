import { z } from "zod";

export type FormState = {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
};

/** Ubah ZodError menjadi map path→pesan (path pertama menang). */
export function zodErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function gagal(message: string, errors?: Record<string, string>): FormState {
  return { ok: false, message, errors };
}

export function sukses(message?: string): FormState {
  return { ok: true, message };
}

/** Baris yang dilewati saat aksi massal (mis. dihapus banyak sekaligus). */
export type BulkGagal = { id: string; nama: string; pesan: string };

export type BulkResult = FormState & {
  diproses?: number;
  berhasil?: number;
  gagal?: BulkGagal[];
};
