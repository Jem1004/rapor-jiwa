/**
 * Setup database PENGEMBANGAN LOKAL memakai PGlite (Postgres WASM in-process).
 * Menjalankan migrasi + seed ke folder ./.pglite tanpa perlu server DB.
 * Bukan untuk produksi — produksi memakai Neon (lihat lib/db/seed.ts).
 *
 *   pnpm db:dev-setup
 */
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

import * as schema from "../lib/db/schema";
import { users, tahunAjaran, pengaturanSekolah } from "../lib/db/schema";

function tahunAjaranBerjalan(): string {
  const now = new Date();
  const y = now.getFullYear();
  const mulai = now.getMonth() + 1 >= 7 ? y : y - 1;
  return `${mulai}/${mulai + 1}`;
}

async function main() {
  const dir = process.env.PGLITE_DIR || ".pglite";
  const client = new PGlite(dir);
  const db = drizzle(client, { schema });

  console.log("→ Menjalankan migrasi ke PGlite…");
  await migrate(db, { migrationsFolder: "drizzle" });

  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "admin123";

  console.log("→ Pengaturan sekolah…");
  await db
    .insert(pengaturanSekolah)
    .values({ id: 1, namaSekolah: "" })
    .onConflictDoNothing({ target: pengaturanSekolah.id });

  console.log("→ Akun admin (admin / " + adminPassword + ")…");
  const [ada] = await db
    .select()
    .from(users)
    .where(eq(users.username, "admin"))
    .limit(1);
  if (!ada) {
    await db.insert(users).values({
      nama: "Administrator Sekolah",
      username: "admin",
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: "admin",
      aktif: true,
    });
  }

  console.log("→ Tahun ajaran aktif…");
  const semua = await db.select().from(tahunAjaran);
  if (semua.length === 0) {
    await db
      .insert(tahunAjaran)
      .values({ nama: tahunAjaranBerjalan(), aktif: true });
  }

  await client.close();
  console.log("✓ PGlite siap di ./" + dir);
}

main().catch((e) => {
  console.error("✗ Setup dev-db gagal:", e);
  process.exit(1);
});
