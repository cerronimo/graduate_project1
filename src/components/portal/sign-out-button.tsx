"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  return <button type="button" className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50" onClick={async () => {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }}>Çıkış yap</button>;
}
