import { createClient } from "@/lib/supabase/server";

// Rol → giriş sonrası açılacak panel (profiles.role / user_role enum değerleri).
// Enum'daki gerçek isimler farklıysa sadece burayı değiştirmek yeterli.
// student burada yok: öğrenci paneli IlsuBranch'te, birleşince eklenecek.
export const ROLE_HOME: Record<string, string> = {
  student: "/student/dashboard",
  admin: "/admin",
  advisor: "/advisor",
  coordinator: "/coordinator",
  evaluator: "/evaluator/assigned",
};

export type CurrentProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: string | null;
};

// Giriş yapmış kullanıcının profilini sunucu tarafında okur.
export async function getCurrentProfile(): Promise<CurrentProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("full_name, email, role")
    .eq("id", user.id)
    .maybeSingle();

  return {
    id: user.id,
    email: data?.email ?? user.email ?? null,
    fullName: data?.full_name ?? null,
    role: data?.role ?? null,
  };
}

export function getRoleHome(profile: CurrentProfile | null) {
  return profile?.role ? ROLE_HOME[profile.role] : undefined;
}
