import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (fallback DB dev lokal) memuat aset .wasm/.data dari node_modules;
  // jangan di-bundle agar aset tetap ditemukan saat runtime.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
