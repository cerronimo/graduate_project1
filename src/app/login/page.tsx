"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
      if (signInError || !data.user) throw signInError ?? new Error("Giriş başarısız.");
      const { data: profile, error: profileError } = await supabase.from("profiles")
        .select("role").eq("id", data.user.id).single();
      if (profileError || !profile) throw profileError ?? new Error("Hesap rolü bulunamadı.");
      const destinations: Record<string, string> = {
        student: "/student/dashboard",
        evaluator: "/evaluator/assigned",
        coordinator: "/coordinator",
        admin: "/admin",
      };
      const defaultPath = destinations[profile.role] ?? "/";
      const requested = new URLSearchParams(window.location.search).get("next");
      const allowed = requested && (profile.role === "evaluator" && requested.startsWith("/evaluator/") || profile.role === "student" && requested.startsWith("/student/") || profile.role === "coordinator" && requested.startsWith("/coordinator") || profile.role === "admin" && requested.startsWith("/admin"));
      router.replace(allowed ? requested! : defaultPath);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Giriş başarısız.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <form onSubmit={signIn} className="w-full max-w-md space-y-5 rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-900">STAMS · Giriş</h1>
        <label className="block text-sm font-medium">E-posta
          <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 w-full rounded-md border p-3" />
        </label>
        <label className="block text-sm font-medium">Şifre
          <input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 w-full rounded-md border p-3" />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="w-full rounded-md bg-blue-700 p-3 font-semibold text-white disabled:opacity-50">{busy ? "Giriş yapılıyor..." : "Giriş yap"}</button>
      </form>
    </main>
  );
}
