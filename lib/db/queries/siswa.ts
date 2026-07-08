import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { kelas, siswa, type Siswa } from "@/lib/db/schema";
import { getTahunAktif } from "./tahun-ajaran";

export type SiswaRow = {
  id: string;
  nama: string;
  nisn: string | null;
  jenisKelamin: string | null;
  aktif: boolean;
  kelasId: string;
  kelasNama: string;
};

/** Semua siswa pada tahun ajaran aktif + nama kelasnya. */
export async function listSiswaTahunAktif(): Promise<SiswaRow[]> {
  const tahun = await getTahunAktif();
  if (!tahun) return [];

  return db
    .select({
      id: siswa.id,
      nama: siswa.nama,
      nisn: siswa.nisn,
      jenisKelamin: siswa.jenisKelamin,
      aktif: siswa.aktif,
      kelasId: kelas.id,
      kelasNama: kelas.nama,
    })
    .from(siswa)
    .innerJoin(kelas, eq(kelas.id, siswa.kelasId))
    .where(eq(kelas.tahunAjaranId, tahun.id))
    .orderBy(asc(kelas.nama), asc(siswa.nama));
}

/** Siswa aktif dalam satu kelas, urut nama. */
export async function listSiswaKelas(kelasId: string): Promise<Siswa[]> {
  return db
    .select()
    .from(siswa)
    .where(and(eq(siswa.kelasId, kelasId), eq(siswa.aktif, true)))
    .orderBy(asc(siswa.nama));
}

export async function getSiswa(id: string) {
  const [row] = await db
    .select({
      id: siswa.id,
      nama: siswa.nama,
      nisn: siswa.nisn,
      jenisKelamin: siswa.jenisKelamin,
      aktif: siswa.aktif,
      kelasId: kelas.id,
      kelasNama: kelas.nama,
      tahunAjaranId: kelas.tahunAjaranId,
      waliKelasId: kelas.waliKelasId,
    })
    .from(siswa)
    .innerJoin(kelas, eq(kelas.id, siswa.kelasId))
    .where(eq(siswa.id, id))
    .limit(1);
  return row ?? null;
}
