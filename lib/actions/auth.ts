"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export type MasukState = { error?: string };

export async function masuk(
  _prev: MasukState,
  formData: FormData
): Promise<MasukState> {
  const next = String(formData.get("next") || "/dashboard");
  const redirectTo = next.startsWith("/") ? next : "/dashboard";

  try {
    await signIn("credentials", {
      username: String(formData.get("username") || "").trim(),
      password: String(formData.get("password") || ""),
      redirectTo,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Nama pengguna atau kata sandi salah." };
    }
    // Redirect internal Next.js harus dilempar ulang.
    throw error;
  }
}

export async function keluar() {
  await signOut({ redirectTo: "/login" });
}
