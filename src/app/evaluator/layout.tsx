"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { EvaluatorLanguageContext, type EvaluatorLanguage } from "./language-context";

export default function EvaluatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [language, setLanguage] = useState<EvaluatorLanguage>("tr");
  const router = useRouter();
  const pathname = usePathname();
  const isEvaluation = pathname.startsWith("/evaluator/evaluation");
  const isReview = pathname.startsWith("/evaluator/review");
  const isGrading = pathname.startsWith("/evaluator/grading");
  const isFeedback = pathname.startsWith("/evaluator/feedback");

  return (
    <EvaluatorLanguageContext.Provider value={language}>
      <div className="min-h-screen bg-white p-0 text-[#17213a] lg:p-4">
        <div className="min-h-screen overflow-hidden bg-white lg:flex lg:min-h-[calc(100vh-2rem)] lg:rounded-[20px]">
          <aside className="shrink-0 border-r border-gray-200 bg-white text-gray-900 lg:w-64 xl:w-72">
            <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
              <Image src="/emu-logo.png" alt="EMU" width={52} height={52} className="h-13 w-13 shrink-0 rounded-full" priority />
              <div>
                <p className="text-2xl font-bold tracking-wide">STAMS</p>
                <p className="text-xs text-gray-500">{language === "tr" ? "Değerlendirici Paneli" : "Evaluator Portal"}</p>
              </div>
            </div>
            <nav aria-label={language === "tr" ? "Değerlendirici menüsü" : "Evaluator navigation"} className="flex flex-col gap-1 p-4">
              <Link href="/evaluator/assigned" aria-current={!isEvaluation && !isReview && !isGrading && !isFeedback ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm font-medium ${!isEvaluation && !isReview && !isGrading && !isFeedback ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-[#edf0fa]"}`}>
                {language === "tr" ? "Atanan Başvurular" : "Assigned Submissions"}
              </Link>
              <Link href="/evaluator/evaluation" aria-current={isEvaluation ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm font-medium ${isEvaluation ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-[#edf0fa]"}`}>
                {language === "tr" ? "Başvuru Değerlendirme" : "Submission Evaluation"}
              </Link>
              <Link href="/evaluator/review" aria-current={isReview ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm font-medium ${isReview ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-[#edf0fa]"}`}>
                {language === "tr" ? "Rapor ve Günlük İnceleme" : "Reports and Logbooks"}
              </Link>
              <Link href="/evaluator/grading" aria-current={isGrading ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm font-medium ${isGrading ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-[#edf0fa]"}`}>
                {language === "tr" ? "Notlandırma" : "Grading"}
              </Link>
              <Link href="/evaluator/feedback" aria-current={isFeedback ? "page" : undefined} className={`rounded-md px-3 py-2 text-sm font-medium ${isFeedback ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-[#edf0fa]"}`}>
                {language === "tr" ? "Geri Bildirim" : "Feedback"}
              </Link>
            </nav>
          </aside>

          <div className="min-w-0 flex-1 bg-[#f1f2f4] lg:mt-10 lg:rounded-tl-[26px]">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#d3d6de] px-6 py-5 sm:px-8 xl:px-10">
              <div className="flex items-center gap-3 text-sm sm:text-base">
                <span className="h-2.5 w-2.5 rounded-full bg-[#212f6b]" aria-hidden="true" />
                <span className="font-medium text-[#303c65]">STAMS</span>
                <span className="text-slate-400" aria-hidden="true">/</span>
                <span className="font-semibold text-[#212f6b]">{isFeedback ? (language === "tr" ? "Geri Bildirim" : "Feedback") : isGrading ? (language === "tr" ? "Notlandırma" : "Grading") : isReview ? (language === "tr" ? "Rapor ve Günlük İnceleme" : "Reports and Logbooks") : isEvaluation ? (language === "tr" ? "Başvuru Değerlendirme" : "Submission Evaluation") : (language === "tr" ? "Atanan Başvurular" : "Assigned Submissions")}</span>
              </div>
              <div className="flex items-center gap-3 sm:gap-5">
                <button type="button" onClick={async () => { await createClient().auth.signOut(); router.replace("/login"); router.refresh(); }} className="text-sm text-[#303c65] hover:underline">{language === "tr" ? "Çıkış" : "Sign out"}</button>
                <div className="flex rounded-lg border border-[#cbd1df] bg-white p-1" role="group" aria-label={language === "tr" ? "Dil seçimi" : "Language selection"}>
                  {(["tr", "en"] as const).map((option) => (
                    <button key={option} type="button" onClick={() => setLanguage(option)} aria-pressed={language === option} className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${language === option ? "bg-[#212f6b] text-white" : "text-[#58617a] hover:bg-[#eef0f6]"}`}>
                      {option.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#212f6b] text-sm font-semibold text-white" aria-label={language === "tr" ? "Değerlendirici" : "Evaluator"}>D</div>
              </div>
            </header>
            <main className="mx-auto max-w-[1500px] px-6 py-8 sm:px-8 xl:px-10 xl:py-10">{children}</main>
          </div>
        </div>
      </div>
    </EvaluatorLanguageContext.Provider>
  );
}
