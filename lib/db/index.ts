import { createRequire } from "node:module";
import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import * as schema from "./schema";

/**
 * Klien Drizzle.
 *
 * Produksi / Vercel: driver HTTP Neon (@neondatabase/serverless) — sesuai PRD.
 * Pengembangan lokal tanpa DATABASE_URL: fallback ke PGlite (Postgres WASM
 * in-process) agar aplikasi bisa dijalankan & diuji tanpa server DB.
 * Fallback ini HANYA aktif saat NODE_ENV !== 'production'.
 *
 * Diinisialisasi lazy agar `next build` tidak butuh koneksi DB.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _db: any = null;

function pakaiNeon(): boolean {
  const url = process.env.DATABASE_URL;
  return !!url && /^postgres(ql)?:\/\//.test(url);
}

function createDb() {
  if (pakaiNeon()) {
    return drizzleNeon(neon(process.env.DATABASE_URL!), { schema });
  }

  if (process.env.NODE_ENV !== "production") {
    // Fallback pengembangan lokal (PGlite). Dimuat lewat require agar tidak
    // ikut ter-bundle ke edge/produksi.
    const req = createRequire(import.meta.url);
    const { PGlite } = req("@electric-sql/pglite");
    const { drizzle: drizzlePglite } = req("drizzle-orm/pglite");
    const dir = process.env.PGLITE_DIR || ".pglite";
    return drizzlePglite(new PGlite(dir), { schema });
  }

  throw new Error(
    "DATABASE_URL belum diset. Salin .env.example ke .env.local dan isi connection string Neon."
  );
}

export const db = new Proxy({} as NeonHttpDatabase<typeof schema>, {
  get(_target, prop) {
    if (!_db) _db = createDb();
    return _db[prop];
  },
});

export { schema };
