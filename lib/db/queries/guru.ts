import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { kelas, users } from "@/lib/db/schema";
import { getTahunAktif } from "./tahun-ajaran";

export type GuruRow = {
  id: string;
  nama: string;
  username: string;
  aktif: boolean;
  kelasDiampu: string[];
};

/** Daftar wali kelas + kelas yang diampu pada tahun ajaran aktif. */
export async function listWaliKelas(): Promise<GuruRow[]> {
  const tahun = await getTahunAktif();

  const guru = await db
    .select()
    .from(users)
    .where(eq(users.role, "wali_kelas"))
    .orderBy(asc(users.nama));

  let kelasList: { nama: string; waliKelasId: string | null }[] = [];
  if (tahun) {
    kelasList = await db
      .select({ nama: kelas.nama, waliKelasId: kelas.waliKelasId })
      .from(kelas)
      .where(eq(kelas.tahunAjaranId, tahun.id));
  }

  return guru.map((g) => ({
    id: g.id,
    nama: g.nama,
    username: g.username,
    aktif: g.aktif,
    kelasDiampu: kelasList
      .filter((k) => k.waliKelasId === g.id)
      .map((k) => k.nama),
  }));
}

/** Opsi wali kelas untuk dropdown assign (hanya yang aktif). */
export async function opsiWaliKelas(): Promise<
  { id: string; nama: string }[]
> {
  return db
    .select({ id: users.id, nama: users.nama })
    .from(users)
    .where(and(eq(users.role, "wali_kelas"), eq(users.aktif, true)))
    .orderBy(asc(users.nama));
}
