import type { NextAuthConfig } from "next-auth";

/**
 * Konfigurasi Auth.js yang aman untuk edge (tanpa db / bcrypt).
 * Dipakai oleh middleware. Provider Credentials ditambahkan di auth.ts.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.nama = user.nama;
        token.username = user.username;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.role = String(token.role ?? "");
        session.user.nama = String(token.nama ?? "");
        session.user.username = String(token.username ?? "");
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
