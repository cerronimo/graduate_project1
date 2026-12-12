"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StudentIdentityContext, type StudentIdentity } from "./identity-context";
import Sidebar from "@/components/student/sidebar";
import { StudentLanguageContext, type StudentLanguage } from "./language-context";
import { studentText } from "@/lib/student-translations";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [language, setLanguage] = useState<StudentLanguage>("tr");
  const [identity, setIdentity] = useState<StudentIdentity | null>(null);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) { router.replace("/login?next=/student/dashboard"); return; }
      const [{ data: profile }, { data: student }] = await Promise.all([
        supabase.from("profiles").select("full_name,role").eq("id", user.id).single(),
        supabase.from("student_profiles").select("student_number,department").eq("id", user.id).maybeSingle(),
      ]);
      if (!active) return;
      if (profile?.role !== "student") { router.replace("/login"); return; }
      setIdentity({ name: profile.full_name || user.email || "Öğrenci", studentNo: student?.student_number || "", department: student?.department || "" });
    }
    void load();
    return () => { active = false; };
  }, [router]);

  return (
    <StudentLanguageContext.Provider value={language}>
    <StudentIdentityContext.Provider value={identity}>
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <aside className="w-60 shrink-0 border-r border-gray-200 bg-white">
        <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
          <Image src="/emu-logo.png" alt="EMU" width={52} height={52} className="h-13 w-13 shrink-0 rounded-full" priority />
          <div>
            <p className="text-2xl font-bold tracking-wide">STAMS</p>
            <p className="text-xs text-gray-500">{language === "tr" ? "Öğrenci Paneli" : "Student Portal"}</p>
          </div>
        </div>
        <Sidebar />
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-8 py-4">
          <p className="text-sm text-gray-500">{studentText(language, "Summer Training Automated Management System")}</p>
          <div className="flex items-center gap-4">
            <button type="button" onClick={async () => { await createClient().auth.signOut(); router.replace("/login"); router.refresh(); }} className="text-sm text-blue-700 hover:underline">{language === "tr" ? "Çıkış" : "Sign out"}</button>
            <div className="flex rounded-lg border border-gray-200 bg-white p-1" role="group" aria-label={language === "tr" ? "Dil seçimi" : "Language selection"}>
              {(["tr", "en"] as const).map((option) => (
                <button key={option} type="button" onClick={() => setLanguage(option)} aria-pressed={language === option} className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${language === option ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
                  {option.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="text-right">
            <p className="text-sm font-medium">{identity?.name ?? "..."}</p>
            <p className="text-xs text-gray-500">{identity?.studentNo ?? ""}</p>
            </div>
          </div>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
    </StudentIdentityContext.Provider>
    </StudentLanguageContext.Provider>
  );
}
