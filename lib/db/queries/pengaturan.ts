import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { pengaturanSekolah, type PengaturanSekolah } from "@/lib/db/schema";

const KOSONG: PengaturanSekolah = {
  id: 1,
  namaSekolah: "",
  alamat: null,
  namaKepsek: null,
  nipKepsek: null,
  logoUrl: null,
  kota: null,
};

/** Ambil satu-satunya baris pengaturan sekolah (id = 1). */
export async function getPengaturan(): Promise<PengaturanSekolah> {
  const [row] = await db
    .select()
    .from(pengaturanSekolah)
    .where(eq(pengaturanSekolah.id, 1))
    .limit(1);
  return row ?? KOSONG;
}
