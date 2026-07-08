import "server-only";
import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { kelas, siswa, users } from "@/lib/db/schema";
import { getTahunAktif } from "./tahun-ajaran";

export type KelasRow = {
  id: string;
  nama: string;
  waliKelasId: string | null;
  waliNama: string | null;
  jumlahSiswa: number;
};

/** Daftar kelas pada tahun ajaran aktif + wali + jumlah siswa aktif. */
export async function listKelasTahunAktif(): Promise<KelasRow[]> {
  const tahun = await getTahunAktif();
  if (!tahun) return [];

  const rows = await db
    .select({
      id: kelas.id,
      nama: kelas.nama,
      waliKelasId: kelas.waliKelasId,
      waliNama: users.nama,
      jumlahSiswa: sql<number>`count(${siswa.id})`.mapWith(Number),
    })
    .from(kelas)
    .leftJoin(users, eq(users.id, kelas.waliKelasId))
    .leftJoin(
      siswa,
      and(eq(siswa.kelasId, kelas.id), eq(siswa.aktif, true))
    )
    .where(eq(kelas.tahunAjaranId, tahun.id))
    .groupBy(kelas.id, users.nama)
    .orderBy(asc(kelas.nama));

  return rows;
}

/** Opsi kelas (tahun aktif) untuk dropdown. */
export async function opsiKelasTahunAktif(): Promise<
  { id: string; nama: string }[]
> {
  const tahun = await getTahunAktif();
  if (!tahun) return [];
  return db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(eq(kelas.tahunAjaranId, tahun.id))
    .orderBy(asc(kelas.nama));
}

export async function getKelas(id: string) {
  const [row] = await db.select().from(kelas).where(eq(kelas.id, id)).limit(1);
  return row ?? null;
}
