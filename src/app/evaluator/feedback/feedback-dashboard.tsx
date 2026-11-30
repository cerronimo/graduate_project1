"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import { useEvaluatorLanguage } from "../language-context";

type Draft = { reportScore: string; logbookScore: string; feedback: string };
const emptyDraft: Draft = { reportScore: "", logbookScore: "", feedback: "" };

function readDrafts(): Record<string, Draft> {
  const drafts: Record<string, Draft> = {};
  for (const submission of assignedSubmissions) {
    try {
      const saved = window.localStorage.getItem(`stams-evaluation-draft:${submission.id}`);
      if (!saved) continue;
      const value: unknown = JSON.parse(saved);
      if (value && typeof value === "object" && "reportScore" in value && "logbookScore" in value && "feedback" in value && typeof value.reportScore === "string" && typeof value.logbookScore === "string" && typeof value.feedback === "string") {
        drafts[submission.id] = { reportScore: value.reportScore, logbookScore: value.logbookScore, feedback: value.feedback };
      }
    } catch {
      continue;
    }
  }
  return drafts;
}

export default function FeedbackDashboard() {
  const language = useEvaluatorLanguage();
  const tr = language === "tr";
  const [selectedId, setSelectedId] = useState(assignedSubmissions[0].id);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const refresh = () => setDrafts(readDrafts());
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener("storage", refresh);
    return () => { window.clearTimeout(timer); window.removeEventListener("storage", refresh); };
  }, []);

  const selected = assignedSubmissions.find((submission) => submission.id === selectedId) ?? assignedSubmissions[0];
  const draft = drafts[selected.id] ?? emptyDraft;
  const withFeedback = assignedSubmissions.filter((submission) => (drafts[submission.id]?.feedback ?? "").trim()).length;
  const query = search.trim().toLocaleLowerCase(tr ? "tr-TR" : "en-GB");
  const visible = assignedSubmissions.filter((submission) => [submission.name, submission.studentNumber, submission.company].some((value) => value.toLocaleLowerCase(tr ? "tr-TR" : "en-GB").includes(query)));

  function select(id: string) {
    setSelectedId(id);
    setMessage("");
  }

  function updateFeedback(value: string) {
    setDrafts((previous) => ({ ...previous, [selected.id]: { ...(previous[selected.id] ?? emptyDraft), feedback: value } }));
    setMessage("");
  }

  function save() {
    try {
      window.localStorage.setItem(`stams-evaluation-draft:${selected.id}`, JSON.stringify(drafts[selected.id] ?? emptyDraft));
      setMessage(tr ? "Geri bildirim taslağı yalnızca bu tarayıcıya kaydedildi." : "Feedback draft saved in this browser only.");
    } catch {
      setMessage(tr ? "Taslak kaydedilemedi. Tarayıcı depolamasını kontrol edin." : "Draft could not be saved. Check browser storage.");
    }
  }

  return (
    <div className="space-y-7 text-[#17213a]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-bold tracking-tight text-[#202f69] sm:text-3xl">{tr ? "Geri Bildirim" : "Feedback"}</h1><p className="mt-2 text-[#626a7b]">{tr ? "Atanan öğrenciler için değerlendirme notlarını hazırlayın ve gözden geçirin." : "Prepare and review evaluation notes for assigned students."}</p></div>
        <span className="rounded-full bg-[#e9edfb] px-4 py-2 text-xs font-semibold text-[#263b82]">{tr ? "Tasarım önizlemesi · örnek başvurular" : "Design preview · sample submissions"}</span>
      </div>

      <section className="grid gap-4 sm:grid-cols-3" aria-label={tr ? "Geri bildirim özeti" : "Feedback summary"}>
        {[
          { label: tr ? "Atanan öğrenci" : "Assigned students", value: assignedSubmissions.length },
          { label: tr ? "Metni girilen" : "With feedback text", value: withFeedback },
          { label: tr ? "Metni eksik" : "Missing feedback text", value: assignedSubmissions.length - withFeedback },
        ].map((item) => <div key={item.label} className="rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)]"><p className="text-3xl font-bold text-[#212f6b]">{item.value}</p><p className="mt-2 text-sm text-[#6c7280]">{item.label}</p></div>)}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,1.5fr)]">
        <section className="self-start overflow-hidden rounded-[18px] bg-white shadow-[0_5px_16px_rgba(22,31,68,0.06)]" aria-labelledby="student-list-heading">
          <div className="border-b border-[#e3e6ed] p-5 sm:p-6"><h2 id="student-list-heading" className="text-lg font-bold text-[#202f69]">{tr ? "Öğrenciler" : "Students"}</h2><label htmlFor="feedback-search" className="sr-only">{tr ? "Öğrenci ara" : "Search students"}</label><input id="feedback-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tr ? "Öğrenci ara" : "Search students"} className="mt-4 min-h-11 w-full rounded-lg border border-[#c9ced9] px-4 text-sm outline-none focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5]" /></div>
          <div className="max-h-[520px] overflow-y-auto p-3">
            {visible.length ? visible.map((submission) => {
              const written = Boolean(drafts[submission.id]?.feedback.trim());
              return <button key={submission.id} type="button" onClick={() => select(submission.id)} aria-current={selected.id === submission.id ? "true" : undefined} className={`mb-1 flex w-full items-center justify-between gap-3 rounded-xl px-4 py-4 text-left ${selected.id === submission.id ? "bg-[#edf0fa]" : "hover:bg-[#f6f7fa]"}`}>
                <span className="min-w-0"><span className="block font-semibold text-[#202f69]">{submission.name}</span><span className="mt-1 block truncate text-xs text-[#737b8c]">{submission.studentNumber} · {submission.company}</span></span>
                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${written ? "bg-[#3d9c68]" : "bg-[#d7a33a]"}`} aria-label={written ? (tr ? "Metin var" : "Has text") : (tr ? "Metin eksik" : "No text")} />
              </button>;
            }) : <p className="px-4 py-8 text-center text-sm text-[#737b8c]">{tr ? "Öğrenci bulunamadı." : "No student found."}</p>}
          </div>
        </section>

        <section className="rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)] sm:p-8" aria-labelledby="feedback-editor-heading">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e3e6ed] pb-5">
            <div><p className="text-xs font-semibold uppercase tracking-wider text-[#6c7690]">{selected.id}</p><h2 id="feedback-editor-heading" className="mt-2 text-xl font-bold text-[#202f69]">{selected.name}</h2><p className="mt-1 text-sm text-[#68728a]">{selected.studentNumber} · {selected.company}</p></div>
            <Link href={`/evaluator/evaluation/${selected.id}`} className="rounded-lg border border-[#cbd1df] px-4 py-2.5 text-sm font-semibold text-[#273a79] hover:bg-[#edf0fa]">{tr ? "Değerlendirmeyi aç →" : "Open evaluation →"}</Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-[#edf0fa] px-5 py-4"><p className="text-xs text-[#66718e]">{tr ? "Rapor puanı" : "Report score"}</p><p className="mt-1 text-xl font-bold text-[#202f69]">{draft.reportScore || "—"}</p></div>
            <div className="rounded-xl bg-[#edf0fa] px-5 py-4"><p className="text-xs text-[#66718e]">{tr ? "Günlük puanı" : "Logbook score"}</p><p className="mt-1 text-xl font-bold text-[#202f69]">{draft.logbookScore || "—"}</p></div>
          </div>

          <label htmlFor="feedback-text" className="mt-6 block text-sm font-semibold text-[#35415e]">{tr ? "Öğrenciye geri bildirim taslağı" : "Feedback draft for the student"}</label>
          <p className="mt-1 text-xs leading-5 text-[#737b8c]">{tr ? "Güçlü yönleri, geliştirilmesi gereken noktaları ve somut önerileri yazın." : "Describe strengths, areas to improve, and concrete suggestions."}</p>
          <textarea id="feedback-text" value={draft.feedback} onChange={(event) => updateFeedback(event.target.value)} maxLength={2000} rows={8} placeholder={tr ? "Değerlendirme notunuzu buraya yazın..." : "Write your evaluation notes here..."} className="mt-3 w-full resize-y rounded-lg border border-[#c9ced9] p-4 text-sm leading-6 outline-none placeholder:text-[#9096a2] focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5]" />
          <p className="text-right text-xs text-[#737b8c]">{draft.feedback.length} / 2000</p>

          <div className="mt-6 rounded-xl border border-[#e3e6ed] bg-[#fafbfe] p-5"><h3 className="font-semibold text-[#293963]">{tr ? "Metin önizlemesi" : "Text preview"}</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#48536e]">{draft.feedback.trim() || (tr ? "Geri bildirim yazıldığında burada görünecek." : "Your feedback will appear here as you type.")}</p></div>
          <div className="mt-6 border-t border-[#e5e7ed] pt-5"><p className="text-xs leading-5 text-[#737b8c]">{tr ? "Taslak bu tarayıcıda saklanır. Öğrenciye gönderilmez veya Supabase’e kaydedilmez." : "Drafts are stored in this browser. They are not sent to the student or saved to Supabase."}</p><button type="button" onClick={save} className="mt-4 min-h-11 rounded-lg bg-[#212f6b] px-6 text-sm font-semibold text-white hover:bg-[#304389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212f6b]">{tr ? "Taslağı bu tarayıcıda kaydet" : "Save draft in this browser"}</button>{message && <p role="status" className="mt-3 text-sm text-[#273a79]">{message}</p>}</div>
        </section>
      </div>
    </div>
  );
}
