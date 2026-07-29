import { redirect } from "next/navigation";
import { auth } from "@/auth";

export type SesiUser = {
  id: string;
  role: string;
  nama: string;
  username: string;
};

/** Ambil user sesi saat ini, atau null bila belum login. */
export async function getCurrentUser(): Promise<SesiUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    role: session.user.role,
    nama: session.user.nama,
    username: session.user.username,
  };
}

/** Wajib login. Redirect ke /login bila belum. */
export async function requireUser(): Promise<SesiUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/** Wajib admin. */
export async function requireAdmin(): Promise<SesiUser> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}

/** Wajib wali kelas. */
export async function requireWaliKelas(): Promise<SesiUser> {
  const user = await requireUser();
  if (user.role !== "wali_kelas") redirect("/dashboard");
  return user;
}

/** Wajib admin atau wali kelas (untuk layar yang boleh diakses keduanya). */
export async function requireAdminOrWali(): Promise<SesiUser> {
  const user = await requireUser();
  if (user.role !== "admin" && user.role !== "wali_kelas") redirect("/dashboard");
  return user;
}
