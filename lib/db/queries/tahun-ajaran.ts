import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tahunAjaran, type TahunAjaran } from "@/lib/db/schema";

export async function getTahunAktif(): Promise<TahunAjaran | null> {
  const [row] = await db
    .select()
    .from(tahunAjaran)
    .where(eq(tahunAjaran.aktif, true))
    .limit(1);
  return row ?? null;
}

export async function listTahun(): Promise<TahunAjaran[]> {
  return db.select().from(tahunAjaran).orderBy(desc(tahunAjaran.nama));
}
