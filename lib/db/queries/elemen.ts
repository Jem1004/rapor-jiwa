import "server-only";
import { asc, eq, or, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { elemenKustom, users } from "@/lib/db/schema";
import {
  ELEMEN_STANDAR_LIST,
  PEMANDU_DEFAULT_DUKUNGAN,
  PEMANDU_DEFAULT_POSITIF,
  type ElemenInfo,
} from "@/lib/domain";

function keInfo(row: {
  kode: string;
  label: string;
  deskripsi: string | null;
  pemanduPositif: string | null;
  pemanduDukungan: string | null;
}): ElemenInfo {
  return {
    kode: row.kode,
    label: row.label,
    deskripsi: row.deskripsi ?? "",
    pemanduPositif: row.pemanduPositif || PEMANDU_DEFAULT_POSITIF,
    pemanduDukungan: row.pemanduDukungan || PEMANDU_DEFAULT_DUKUNGAN,
    kustom: true,
  };
}

/**
 * Elemen yang bisa DIPILIH user saat mengisi: 5 standar + kustom aktif.
 * Aturan visibilitas kustom: buatan admin = global; buatan wali = miliknya sendiri.
 */
export async function listElemenTersedia(
  userId: string
): Promise<ElemenInfo[]> {
  const kustom = await db
    .select({
      kode: elemenKustom.kode,
      label: elemenKustom.label,
      deskripsi: elemenKustom.deskripsi,
      pemanduPositif: elemenKustom.pemanduPositif,
      pemanduDukungan: elemenKustom.pemanduDukungan,
    })
    .from(elemenKustom)
    .innerJoin(users, eq(users.id, elemenKustom.dibuatOleh))
    .where(
      and(
        eq(elemenKustom.aktif, true),
        or(eq(users.role, "admin"), eq(elemenKustom.dibuatOleh, userId))
      )
    )
    .orderBy(asc(elemenKustom.createdAt));

  return [...ELEMEN_STANDAR_LIST, ...kustom.map(keInfo)];
}

/**
 * Peta kode→info untuk MENAMPILKAN entri yang sudah ada (cetak, timeline,
 * final view). Mencakup SEMUA kustom — termasuk yang nonaktif atau milik
 * wali lain — agar riwayat lama tetap terbaca dan tidak hilang saat diedit.
 */
export async function getElemenMap(): Promise<Record<string, ElemenInfo>> {
  const kustom = await db
    .select({
      kode: elemenKustom.kode,
      label: elemenKustom.label,
      deskripsi: elemenKustom.deskripsi,
      pemanduPositif: elemenKustom.pemanduPositif,
      pemanduDukungan: elemenKustom.pemanduDukungan,
    })
    .from(elemenKustom);

  const map: Record<string, ElemenInfo> = {};
  for (const e of ELEMEN_STANDAR_LIST) map[e.kode] = e;
  for (const k of kustom) map[k.kode] = keInfo(k);
  return map;
}

/** Semua kode elemen yang sah (standar + seluruh kustom) — untuk validasi server. */
export async function getKodeElemenSah(): Promise<Set<string>> {
  const kustom = await db
    .select({ kode: elemenKustom.kode })
    .from(elemenKustom);
  return new Set([
    ...ELEMEN_STANDAR_LIST.map((e) => e.kode),
    ...kustom.map((k) => k.kode),
  ]);
}

export type ElemenKustomRow = {
  id: string;
  kode: string;
  label: string;
  deskripsi: string | null;
  pemanduPositif: string | null;
  pemanduDukungan: string | null;
  aktif: boolean;
  pembuatNama: string;
  pembuatRole: string;
};

/** Daftar semua elemen kustom + pembuatnya (untuk panel admin). */
export async function listSemuaElemenKustom(): Promise<ElemenKustomRow[]> {
  return db
    .select({
      id: elemenKustom.id,
      kode: elemenKustom.kode,
      label: elemenKustom.label,
      deskripsi: elemenKustom.deskripsi,
      pemanduPositif: elemenKustom.pemanduPositif,
      pemanduDukungan: elemenKustom.pemanduDukungan,
      aktif: elemenKustom.aktif,
      pembuatNama: users.nama,
      pembuatRole: users.role,
    })
    .from(elemenKustom)
    .innerJoin(users, eq(users.id, elemenKustom.dibuatOleh))
    .orderBy(asc(elemenKustom.createdAt));
}
