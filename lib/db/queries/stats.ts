import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { kelas, raporJiwa, siswa, users } from "@/lib/db/schema";
import { getTahunAktif } from "./tahun-ajaran";

export type ProgresKelas = {
  kelasId: string;
  kelasNama: string;
  waliNama: string | null;
  total: number;
  final: number;
};

/** Progres pengisian (final vs total siswa aktif) per kelas untuk satu periode. */
export async function progresPerKelas(
  bulan: number,
  tahun: number
): Promise<ProgresKelas[]> {
  const t = await getTahunAktif();
  if (!t) return [];

  const kelasRows = await db
    .select({ id: kelas.id, nama: kelas.nama, wali: users.nama })
    .from(kelas)
    .leftJoin(users, eq(users.id, kelas.waliKelasId))
    .where(eq(kelas.tahunAjaranId, t.id))
    .orderBy(asc(kelas.nama));

  const siswaRows = await db
    .select({ id: siswa.id, kelasId: siswa.kelasId })
    .from(siswa)
    .innerJoin(kelas, eq(kelas.id, siswa.kelasId))
    .where(and(eq(kelas.tahunAjaranId, t.id), eq(siswa.aktif, true)));

  const finalRows = await db
    .select({ kelasId: siswa.kelasId })
    .from(raporJiwa)
    .innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId))
    .innerJoin(kelas, eq(kelas.id, siswa.kelasId))
    .where(
      and(
        eq(kelas.tahunAjaranId, t.id),
        eq(siswa.aktif, true),
        eq(raporJiwa.status, "final"),
        eq(raporJiwa.bulan, bulan),
        eq(raporJiwa.tahun, tahun)
      )
    );

  const totalBy = new Map<string, number>();
  for (const s of siswaRows)
    totalBy.set(s.kelasId, (totalBy.get(s.kelasId) ?? 0) + 1);
  const finalBy = new Map<string, number>();
  for (const f of finalRows)
    finalBy.set(f.kelasId, (finalBy.get(f.kelasId) ?? 0) + 1);

  return kelasRows.map((k) => ({
    kelasId: k.id,
    kelasNama: k.nama,
    waliNama: k.wali,
    total: totalBy.get(k.id) ?? 0,
    final: finalBy.get(k.id) ?? 0,
  }));
}

export type RingkasKelasWali = {
  kelasId: string;
  kelasNama: string;
  total: number;
  final: number;
  belum: { id: string; nama: string; status: "belum" | "draft" }[];
};

/** Ringkasan untuk wali kelas: progres + daftar siswa yang belum final. */
export async function ringkasWali(
  waliId: string,
  bulan: number,
  tahun: number
): Promise<RingkasKelasWali[]> {
  const t = await getTahunAktif();
  if (!t) return [];

  const kelasRows = await db
    .select({ id: kelas.id, nama: kelas.nama })
    .from(kelas)
    .where(and(eq(kelas.tahunAjaranId, t.id), eq(kelas.waliKelasId, waliId)))
    .orderBy(asc(kelas.nama));

  const hasil: RingkasKelasWali[] = [];
  for (const k of kelasRows) {
    const siswaRows = await db
      .select({ id: siswa.id, nama: siswa.nama })
      .from(siswa)
      .where(and(eq(siswa.kelasId, k.id), eq(siswa.aktif, true)))
      .orderBy(asc(siswa.nama));

    const entri = await db
      .select({ siswaId: raporJiwa.siswaId, status: raporJiwa.status })
      .from(raporJiwa)
      .innerJoin(siswa, eq(siswa.id, raporJiwa.siswaId))
      .where(
        and(
          eq(siswa.kelasId, k.id),
          eq(raporJiwa.bulan, bulan),
          eq(raporJiwa.tahun, tahun)
        )
      );
    const statusBy = new Map(entri.map((e) => [e.siswaId, e.status]));

    let final = 0;
    const belum: RingkasKelasWali["belum"] = [];
    for (const s of siswaRows) {
      const st = statusBy.get(s.id);
      if (st === "final") final++;
      else belum.push({ id: s.id, nama: s.nama, status: st === "draft" ? "draft" : "belum" });
    }

    hasil.push({
      kelasId: k.id,
      kelasNama: k.nama,
      total: siswaRows.length,
      final,
      belum,
    });
  }
  return hasil;
}
