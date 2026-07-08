import "server-only";
import { and, asc, eq, gte, inArray, lte } from "drizzle-orm";
import { db } from "@/lib/db";
import { kelas, raporJiwa, raporJiwaItem, siswa } from "@/lib/db/schema";


export type EntriItem = {
  elemen: string;
  teksPositif: string;
  teksDukungan: string;
};

export type EntriPeriode = {
  siswaId: string;
  status: "draft" | "final";
  momenSpesifik: string;
  finalizedAt: Date | null;
  printedAt: Date | null;
  items: EntriItem[];
};

/** Semua entri (draft/final) untuk siswa di satu kelas pada satu periode. */
export async function getEntriKelasPeriode(
  kelasId: string,
  bulan: number,
  tahun: number
): Promise<Map<string, EntriPeriode>> {
  const rapor = await db
    .select({
      id: raporJiwa.id,
      siswaId: raporJiwa.siswaId,
      status: raporJiwa.status,
      momenSpesifik: raporJiwa.momenSpesifik,
      finalizedAt: raporJiwa.finalizedAt,
      printedAt: raporJiwa.printedAt,
    })
    .from(raporJiwa)
    .innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId))
    .where(
      and(
        eq(siswa.kelasId, kelasId),
        eq(raporJiwa.bulan, bulan),
        eq(raporJiwa.tahun, tahun)
      )
    );

  const ids = rapor.map((r) => r.id);
  const items = ids.length
    ? await db
        .select()
        .from(raporJiwaItem)
        .where(inArray(raporJiwaItem.raporJiwaId, ids))
        .orderBy(asc(raporJiwaItem.urutan))
    : [];

  const itemsByRapor = new Map<string, EntriItem[]>();
  for (const it of items) {
    const arr = itemsByRapor.get(it.raporJiwaId) ?? [];
    arr.push({
      elemen: it.elemen,
      teksPositif: it.teksPositif,
      teksDukungan: it.teksDukungan ?? "",
    });
    itemsByRapor.set(it.raporJiwaId, arr);
  }

  const out = new Map<string, EntriPeriode>();
  for (const r of rapor) {
    out.set(r.siswaId, {
      siswaId: r.siswaId,
      status: r.status === "final" ? "final" : "draft",
      momenSpesifik: r.momenSpesifik,
      finalizedAt: r.finalizedAt,
      printedAt: r.printedAt,
      items: itemsByRapor.get(r.id) ?? [],
    });
  }
  return out;
}

/** Satu entri lengkap untuk cetak / detail. */
export async function getEntri(
  siswaId: string,
  bulan: number,
  tahun: number
): Promise<EntriPeriode | null> {
  const [r] = await db
    .select()
    .from(raporJiwa)
    .where(
      and(
        eq(raporJiwa.siswaId, siswaId),
        eq(raporJiwa.bulan, bulan),
        eq(raporJiwa.tahun, tahun)
      )
    )
    .limit(1);
  if (!r) return null;

  const items = await db
    .select()
    .from(raporJiwaItem)
    .where(eq(raporJiwaItem.raporJiwaId, r.id))
    .orderBy(asc(raporJiwaItem.urutan));

  return {
    siswaId: r.siswaId,
    status: r.status === "final" ? "final" : "draft",
    momenSpesifik: r.momenSpesifik,
    finalizedAt: r.finalizedAt,
    printedAt: r.printedAt,
    items: items.map((it) => ({
      elemen: it.elemen,
      teksPositif: it.teksPositif,
      teksDukungan: it.teksDukungan ?? "",
    })),
  };
}

/** Riwayat entri final satu siswa lintas bulan (timeline). */
export async function getRiwayatSiswa(siswaId: string) {
  const rapor = await db
    .select()
    .from(raporJiwa)
    .where(eq(raporJiwa.siswaId, siswaId))
    .orderBy(asc(raporJiwa.tahun), asc(raporJiwa.bulan));

  const ids = rapor.map((r) => r.id);
  const items = ids.length
    ? await db
        .select()
        .from(raporJiwaItem)
        .where(inArray(raporJiwaItem.raporJiwaId, ids))
        .orderBy(asc(raporJiwaItem.urutan))
    : [];

  const byRapor = new Map<string, EntriItem[]>();
  for (const it of items) {
    const arr = byRapor.get(it.raporJiwaId) ?? [];
    arr.push({
      elemen: it.elemen,
      teksPositif: it.teksPositif,
      teksDukungan: it.teksDukungan ?? "",
    });
    byRapor.set(it.raporJiwaId, arr);
  }

  return rapor.map((r) => ({
    id: r.id,
    bulan: r.bulan,
    tahun: r.tahun,
    status: r.status === "final" ? ("final" as const) : ("draft" as const),
    momenSpesifik: r.momenSpesifik,
    finalizedAt: r.finalizedAt,
    items: byRapor.get(r.id) ?? [],
  }));
}

export type EntriBulan = {
  bulan: number;
  tahun: number;
  momenSpesifik: string;
  items: EntriItem[];
};

export type RekapSemesterSiswa = {
  siswaId: string;
  bulanFinal: EntriBulan[];
};

/**
 * Rekap semester: seluruh entri FINAL setiap siswa di satu kelas dalam
 * rentang bulan sebuah semester (kalender satu tahun), urut per bulan.
 */
export async function getRekapSemesterKelas(
  kelasId: string,
  tahun: number,
  bulanMin: number,
  bulanMax: number
): Promise<Map<string, EntriBulan[]>> {
  const rapor = await db
    .select({
      id: raporJiwa.id,
      siswaId: raporJiwa.siswaId,
      bulan: raporJiwa.bulan,
      momenSpesifik: raporJiwa.momenSpesifik,
    })
    .from(raporJiwa)
    .innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId))
    .where(
      and(
        eq(siswa.kelasId, kelasId),
        eq(raporJiwa.status, "final"),
        eq(raporJiwa.tahun, tahun),
        gte(raporJiwa.bulan, bulanMin),
        lte(raporJiwa.bulan, bulanMax)
      )
    )
    .orderBy(asc(raporJiwa.bulan));

  const ids = rapor.map((r) => r.id);
  const items = ids.length
    ? await db
        .select()
        .from(raporJiwaItem)
        .where(inArray(raporJiwaItem.raporJiwaId, ids))
        .orderBy(asc(raporJiwaItem.urutan))
    : [];

  const itemsByRapor = new Map<string, EntriItem[]>();
  for (const it of items) {
    const arr = itemsByRapor.get(it.raporJiwaId) ?? [];
    arr.push({
      elemen: it.elemen,
      teksPositif: it.teksPositif,
      teksDukungan: it.teksDukungan ?? "",
    });
    itemsByRapor.set(it.raporJiwaId, arr);
  }

  const out = new Map<string, EntriBulan[]>();
  for (const r of rapor) {
    const arr = out.get(r.siswaId) ?? [];
    arr.push({
      bulan: r.bulan,
      tahun,
      momenSpesifik: r.momenSpesifik,
      items: itemsByRapor.get(r.id) ?? [],
    });
    out.set(r.siswaId, arr);
  }
  return out;
}

/** Kelas yang diampu seorang wali pada tahun ajaran aktif. */
export async function getKelasWali(
  waliId: string,
  tahunAjaranId: string
): Promise<{ id: string; nama: string }[]> {
  return db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(
      and(
        eq(kelas.waliKelasId, waliId),
        eq(kelas.tahunAjaranId, tahunAjaranId)
      )
    )
    .orderBy(asc(kelas.nama));
}
