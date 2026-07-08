import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

import * as schema from "./schema";
import { users, tahunAjaran, pengaturanSekolah } from "./schema";

config({ path: ".env.local" });
config({ path: ".env" });

function tahunAjaranBerjalan(): string {
  const now = new Date();
  const y = now.getFullYear();
  // Tahun ajaran mulai Juli. Sebelum Juli → tahun sebelumnya.
  const mulai = now.getMonth() + 1 >= 7 ? y : y - 1;
  return `${mulai}/${mulai + 1}`;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diset di .env.local");

  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminPassword)
    throw new Error("SEED_ADMIN_PASSWORD belum diset di .env.local");

  const db = drizzle(neon(url), { schema });

  console.log("→ Menyiapkan pengaturan sekolah…");
  await db
    .insert(pengaturanSekolah)
    .values({ id: 1, namaSekolah: "" })
    .onConflictDoNothing({ target: pengaturanSekolah.id });

  console.log("→ Menyiapkan akun admin default…");
  const [adminAda] = await db
    .select()
    .from(users)
    .where(eq(users.username, "admin"))
    .limit(1);

  if (adminAda) {
    console.log("  Akun admin sudah ada, dilewati.");
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await db.insert(users).values({
      nama: "Administrator Sekolah",
      username: "admin",
      passwordHash,
      role: "admin",
      aktif: true,
    });
    console.log("  Akun admin dibuat (username: admin).");
  }

  console.log("→ Menyiapkan tahun ajaran aktif…");
  const semua = await db.select().from(tahunAjaran);
  if (semua.length === 0) {
    const nama = tahunAjaranBerjalan();
    await db.insert(tahunAjaran).values({ nama, aktif: true });
    console.log(`  Tahun ajaran ${nama} dibuat & diaktifkan.`);
  } else {
    console.log("  Tahun ajaran sudah ada, dilewati.");
  }

  console.log("✓ Seed selesai.");
}

main().catch((e) => {
  console.error("✗ Seed gagal:", e);
  process.exit(1);
});
