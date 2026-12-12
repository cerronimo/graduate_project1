"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LOGIN_AT_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/supabase/session";

export type LoginState = { error: string | null };

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete(LOGIN_AT_COOKIE);

  redirect("/login");
}

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "E-posta ve şifre gerekli." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    // 4xx: yanlış bilgi. Diğerleri: Supabase'e ulaşılamıyor (proje duraklatılmış olabilir).
    const wrongCredentials =
      error.status !== undefined && error.status >= 400 && error.status < 500;
    return {
      error: wrongCredentials
        ? "E-posta veya şifre hatalı."
        : "Sunucuya bağlanılamadı. Lütfen daha sonra tekrar deneyin.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(LOGIN_AT_COOKIE, String(Date.now()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  redirect("/");
}
