"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import type { AssignedSubmission } from "@/lib/mock/evaluator";
import { useEvaluatorLanguage } from "../../language-context";

type Draft = { reportScore: string; logbookScore: string; feedback: string };
const emptyDraft: Draft = { reportScore: "", logbookScore: "", feedback: "" };

export default function EvaluationClient({ submission }: { submission: AssignedSubmission }) {
  const language = useEvaluatorLanguage();
  const tr = language === "tr";
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timeout: number | undefined;
    try {
      const saved = window.localStorage.getItem(`stams-evaluation-draft:${submission.id}`);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === "object" && "reportScore" in parsed && "logbookScore" in parsed && "feedback" in parsed && typeof parsed.reportScore === "string" && typeof parsed.logbookScore === "string" && typeof parsed.feedback === "string") {
          const restored: Draft = { reportScore: parsed.reportScore, logbookScore: parsed.logbookScore, feedback: parsed.feedback };
          timeout = window.setTimeout(() => setDraft(restored), 0);
        }
      }
    } catch {
      timeout = window.setTimeout(() => setMessage(tr ? "Bu tarayıcıdaki taslak okunamadı." : "The draft in this browser could not be loaded."), 0);
    }
    return () => window.clearTimeout(timeout);
  }, [submission.id, tr]);

  function update(field: keyof Draft, value: string) {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setMessage("");
  }

  function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      window.localStorage.setItem(`stams-evaluation-draft:${submission.id}`, JSON.stringify(draft));
      setMessage(tr ? "Taslak yalnızca bu tarayıcıya kaydedildi." : "Draft saved in this browser only.");
    } catch {
      setMessage(tr ? "Taslak kaydedilemedi. Tarayıcı depolamasını kontrol edin." : "Draft could not be saved. Check browser storage.");
    }
  }

  const documents = [
    { label: tr ? "Staj raporu" : "Internship report", available: submission.report },
    { label: tr ? "Staj günlüğü" : "Logbook", available: submission.logbook },
  ];
  const reportScore = Number(draft.reportScore);
  const logbookScore = Number(draft.logbookScore);
  const hasFinalGrade = submission.report && submission.logbook && draft.reportScore !== "" && draft.logbookScore !== "" && Number.isFinite(reportScore) && Number.isFinite(logbookScore) && reportScore >= 0 && reportScore <= 100 && logbookScore >= 0 && logbookScore <= 100;
  const finalGrade = hasFinalGrade ? (reportScore * 0.7 + logbookScore * 0.3).toFixed(1) : "—";

  return (
    <div className="space-y-7 text-[#17213a]">
      <div>
        <Link href="/evaluator/assigned" className="inline-flex items-center gap-2 text-sm font-semibold text-[#334580] hover:underline">← {tr ? "Atanan başvurulara dön" : "Back to assigned submissions"}</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#202f69] sm:text-3xl">{tr ? "Başvuru Değerlendirme" : "Submission Evaluation"}</h1>
            <p className="mt-2 text-[#626a7b]">{tr ? "Öğrencinin teslimlerini inceleyin ve değerlendirme taslağı hazırlayın." : "Review the student’s submissions and prepare an evaluation draft."}</p>
          </div>
          <span className="rounded-full bg-[#e9edfb] px-4 py-2 text-xs font-semibold text-[#263b82]">{tr ? "Değerlendirme taslağı bu tarayıcıda saklanır" : "Evaluation draft is stored in this browser"}</span>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.9fr)]">
        <div className="space-y-6">
          <section className="rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)] sm:p-8" aria-labelledby="student-heading">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6c7690]">{submission.id}</p>
                <h2 id="student-heading" className="mt-2 text-xl font-bold text-[#202f69]">{submission.name}</h2>
                <p className="mt-1 text-sm text-[#68728a]">{submission.studentNumber} · {submission.department}</p>
              </div>
              <span className="rounded-full bg-[#edf0fa] px-3 py-1.5 text-xs font-semibold text-[#273a79]">{tr ? submission.status : ({ Bekliyor: "Pending", İnceleniyor: "In review", Tamamlandı: "Completed" } as const)[submission.status]}</span>
            </div>
            <div className="mt-6 grid gap-4 border-t border-[#e5e7ed] pt-5 sm:grid-cols-2">
              <div><p className="text-xs text-[#737b8c]">{tr ? "Staj yeri" : "Internship company"}</p><p className="mt-1 font-semibold text-[#35415e]">{submission.company}</p></div>
              <div><p className="text-xs text-[#737b8c]">{tr ? "Teslim tarihi" : "Submission date"}</p><p className="mt-1 font-semibold text-[#35415e]">{new Intl.DateTimeFormat(tr ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${submission.submittedAt}T00:00:00Z`))}</p></div>
            </div>
          </section>

          <section className="rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)] sm:p-8" aria-labelledby="documents-heading">
            <h2 id="documents-heading" className="text-xl font-bold text-[#202f69]">{tr ? "Teslim edilen belgeler" : "Submitted documents"}</h2>
            <p className="mt-1 text-sm text-[#727986]">{tr ? "Belge bağlantıları veri entegrasyonu tamamlandığında burada açılacak." : "Document links will become available here after data integration."}</p>
            <div className="mt-5 divide-y divide-[#eceef2] rounded-xl border border-[#e3e6ed]">
              {documents.map((document) => (
                <div key={document.label} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3"><span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf0fa] text-[#273a79]">▤</span><span className="font-semibold text-[#34415d]">{document.label}</span></div>
                  <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${document.available ? "bg-[#e9f6ef] text-[#216b44]" : "bg-[#fff7e8] text-[#8b611c]"}`}>{document.available ? (tr ? "Teslim edildi" : "Submitted") : (tr ? "Eksik" : "Missing")}</span>
                </div>
              ))}
            </div>
            <Link href={`/evaluator/review/${submission.id}`} className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-[#cbd1df] px-4 text-sm font-semibold text-[#273a79] hover:bg-[#edf0fa]">{tr ? "Rapor ve günlüğü incele →" : "Review report and logbook →"}</Link>
          </section>
        </div>

        <form onSubmit={saveDraft} className="self-start rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)] sm:p-8" aria-labelledby="evaluation-heading">
          <h2 id="evaluation-heading" className="text-xl font-bold text-[#202f69]">{tr ? "Değerlendirme taslağı" : "Evaluation draft"}</h2>
          <p className="mt-1 text-sm text-[#727986]">{tr ? "Mevcut veritabanı kuralı: rapor %70, günlük %30." : "Current database rule: report 70%, logbook 30%."}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            {(["reportScore", "logbookScore"] as const).map((field) => (
              <label key={field} className="block text-sm font-semibold text-[#35415e]">
                {field === "reportScore" ? (tr ? "Rapor puanı" : "Report score") : (tr ? "Günlük puanı" : "Logbook score")}
                <span className="mt-2 flex items-center rounded-lg border border-[#c9ced9] bg-white focus-within:border-[#212f6b] focus-within:ring-2 focus-within:ring-[#dce2f5]">
                  <input type="number" min="0" max="100" step="1" inputMode="numeric" value={draft[field]} onChange={(event) => update(field, event.target.value)} disabled={field === "reportScore" ? !submission.report : !submission.logbook} placeholder="0–100" className="min-h-11 w-full min-w-0 rounded-lg bg-transparent px-4 outline-none disabled:cursor-not-allowed disabled:bg-[#f5f6f8]" />
                  <span className="pr-4 font-normal text-[#8991a1]">/ 100</span>
                </span>
              </label>
            ))}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-[#edf0fa] px-5 py-4 text-[#202f69]">
            <div><p className="font-semibold">{tr ? "Hesaplanan son puan" : "Calculated final score"}</p><p className="mt-1 text-xs text-[#66718e]">{tr ? "Rapor × 0,70 + günlük × 0,30" : "Report × 0.70 + logbook × 0.30"}</p></div>
            <span className="text-2xl font-bold">{finalGrade}</span>
          </div>
          <label className="mt-6 block text-sm font-semibold text-[#35415e]">
            {tr ? "Öğrenciye geri bildirim" : "Feedback for the student"}
            <textarea value={draft.feedback} onChange={(event) => update("feedback", event.target.value)} rows={7} placeholder={tr ? "Güçlü yönleri ve geliştirilmesi gereken noktaları yazın..." : "Describe strengths and areas for improvement..."} className="mt-2 w-full resize-y rounded-lg border border-[#c9ced9] p-4 font-normal outline-none placeholder:text-[#9096a2] focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5]" />
          </label>
          <div className="mt-6 border-t border-[#e5e7ed] pt-5">
            <p className="text-xs leading-5 text-[#737b8c]">{tr ? "Bu taslak yalnızca kullandığınız tarayıcıda saklanır. Henüz öğrenciye gönderilmez veya Supabase’e kaydedilmez." : "This draft stays in this browser. It is not sent to the student or saved to Supabase yet."}</p>
            <button type="submit" className="mt-4 min-h-11 w-full rounded-lg bg-[#212f6b] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#304389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212f6b]">{tr ? "Taslağı bu tarayıcıda kaydet" : "Save draft in this browser"}</button>
            {message && <p role="status" className="mt-3 text-sm text-[#273a79]">{message}</p>}
          </div>
        </form>
      </div>
    </div>
  );
}
