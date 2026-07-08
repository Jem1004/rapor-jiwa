"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth-helpers";
import {
  guruBuatSchema,
  guruUbahSchema,
  resetPasswordSchema,
} from "@/lib/validation";
import { FormState, gagal, sukses, zodErrors } from "./util";

export async function buatGuru(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = guruBuatSchema.safeParse({
    nama: String(formData.get("nama") ?? "").trim(),
    username: String(formData.get("username") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const { nama, username, password } = parsed.data;

  const [ada] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (ada) {
    return gagal("Nama pengguna sudah dipakai.", {
      username: "Sudah dipakai.",
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.insert(users).values({
    nama,
    username,
    passwordHash,
    role: "wali_kelas",
    aktif: true,
  });

  revalidatePath("/admin/guru");
  revalidatePath("/admin/kelas");
  return sukses(`Akun wali kelas "${nama}" dibuat.`);
}

export async function ubahGuru(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = guruUbahSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    nama: String(formData.get("nama") ?? "").trim(),
    aktif: formData.get("aktif") === "on" || formData.get("aktif") === "true",
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  await db
    .update(users)
    .set({ nama: parsed.data.nama, aktif: parsed.data.aktif ?? true })
    .where(eq(users.id, parsed.data.id));

  revalidatePath("/admin/guru");
  return sukses("Data guru diperbarui.");
}

export async function resetPasswordGuru(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const parsed = resetPasswordSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return gagal("Periksa kembali isian.", zodErrors(parsed.error));
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  await db
    .update(users)
    .set({ passwordHash })
    .where(eq(users.id, parsed.data.id));

  revalidatePath("/admin/guru");
  return sukses("Kata sandi berhasil diganti.");
}
