import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// Instance Auth.js edge-safe (tanpa provider Credentials) khusus middleware.
const { auth } = NextAuth(authConfig);

// Route yang hanya boleh diakses admin.
const ADMIN_ONLY = ["/admin"];

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const path = nextUrl.pathname;

  const isLoginPage = path === "/login";

  // Belum login → arahkan ke /login (kecuali sudah di /login).
  if (!isLoggedIn) {
    if (isLoginPage) return NextResponse.next();
    const url = new URL("/login", nextUrl);
    if (path !== "/") url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  // Sudah login tapi membuka /login → arahkan ke dashboard.
  if (isLoginPage) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Proteksi berdasar peran: area /admin hanya untuk admin.
  const butuhAdmin = ADMIN_ONLY.some(
    (p) => path === p || path.startsWith(`${p}/`)
  );
  if (butuhAdmin && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  // Jalankan di semua route kecuali aset statis & endpoint auth.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
};
