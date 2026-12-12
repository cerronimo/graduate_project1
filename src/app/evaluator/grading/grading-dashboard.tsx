"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { assignedSubmissions, type AssignedSubmission } from "@/lib/mock/evaluator";
import { useEvaluatorLanguage } from "../language-context";

type Draft = { reportScore: string; logbookScore: string; feedback: string };
type Filter = "all" | "ready" | "missing";

function readDrafts(): Record<string, Draft> {
  const result: Record<string, Draft> = {};
  for (const submission of assignedSubmissions) {
    try {
      const value = window.localStorage.getItem(`stams-evaluation-draft:${submission.id}`);
      if (!value) continue;
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === "object" && "reportScore" in parsed && "logbookScore" in parsed && "feedback" in parsed && typeof parsed.reportScore === "string" && typeof parsed.logbookScore === "string" && typeof parsed.feedback === "string") {
        result[submission.id] = { reportScore: parsed.reportScore, logbookScore: parsed.logbookScore, feedback: parsed.feedback };
      }
    } catch {}
  }
  return result;
}

function validScore(value: string) {
  return value.trim() !== "" && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= 100;
}

function isReady(submission: AssignedSubmission, draft: Draft | undefined) {
  return Boolean(submission.report && submission.logbook && draft && validScore(draft.reportScore) && validScore(draft.logbookScore));
}

export default function GradingDashboard() {
  const language = useEvaluatorLanguage();
  const tr = language === "tr";
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const refresh = () => setDrafts(readDrafts());
    const timer = window.setTimeout(refresh, 0);
    window.addEventListener("storage", refresh);
    return () => { window.clearTimeout(timer); window.removeEventListener("storage", refresh); };
  }, []);

  function update(id: string, field: "reportScore" | "logbookScore", value: string) {
    setDrafts((previous) => ({
      ...previous,
      [id]: { reportScore: previous[id]?.reportScore ?? "", logbookScore: previous[id]?.logbookScore ?? "", feedback: previous[id]?.feedback ?? "", [field]: value },
    }));
    setMessage("");
  }

  function save(submission: AssignedSubmission) {
    const draft = drafts[submission.id];
    if (!draft || (draft.reportScore !== "" && !validScore(draft.reportScore)) || (draft.logbookScore !== "" && !validScore(draft.logbookScore))) {
      setMessage(tr ? "Puanlar 0 ile 100 arasında olmalı." : "Scores must be between 0 and 100.");
      return;
    }
    try {
      window.localStorage.setItem(`stams-evaluation-draft:${submission.id}`, JSON.stringify(draft));
      setMessage(tr ? `${submission.name} için taslak bu tarayıcıya kaydedildi.` : `Draft for ${submission.name} saved in this browser.`);
    } catch {
      setMessage(tr ? "Taslak kaydedilemedi. Tarayıcı depolamasını kontrol edin." : "Draft could not be saved. Check browser storage.");
    }
  }

  const readyCount = assignedSubmissions.filter((submission) => isReady(submission, drafts[submission.id])).length;
  const query = search.trim().toLocaleLowerCase(tr ? "tr-TR" : "en-GB");
  const visible = assignedSubmissions.filter((submission) => {
    const ready = isReady(submission, drafts[submission.id]);
    return (filter === "all" || (filter === "ready" ? ready : !ready)) && [submission.name, submission.studentNumber, submission.company].some((value) => value.toLocaleLowerCase(tr ? "tr-TR" : "en-GB").includes(query));
  });

  return (
    <div className="space-y-7 text-[#17213a]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><h1 className="text-2xl font-bold tracking-tight text-[#202f69] sm:text-3xl">{tr ? "Notlandırma" : "Grading"}</h1><p className="mt-2 text-[#626a7b]">{tr ? "Atanan teslimlerin puanlarını karşılaştırın ve taslakları yönetin." : "Compare scores across assigned submissions and manage drafts."}</p></div>
        <span className="rounded-full bg-[#e9edfb] px-4 py-2 text-xs font-semibold text-[#263b82]">{tr ? "Tasarım önizlemesi · örnek başvurular" : "Design preview · sample submissions"}</span>
      </div>

      <section className="grid gap-4 sm:grid-cols-3" aria-label={tr ? "Notlandırma özeti" : "Grading summary"}>
        {[
          { label: tr ? "Atanan başvuru" : "Assigned submissions", count: assignedSubmissions.length },
          { label: tr ? "İki puanı girilen" : "Both scores entered", count: readyCount },
          { label: tr ? "Puanı eksik" : "Missing a score", count: assignedSubmissions.length - readyCount },
        ].map((item) => <div key={item.label} className="rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)]"><p className="text-3xl font-bold text-[#212f6b]">{item.count}</p><p className="mt-2 text-sm text-[#6c7280]">{item.label}</p></div>)}
      </section>

      <div className="rounded-[18px] border border-[#dce2f5] bg-[#f7f8fd] px-6 py-5 text-sm leading-6 text-[#465477]">
        <p className="font-semibold text-[#202f69]">{tr ? "Son puan = rapor × %70 + günlük × %30" : "Final score = report × 70% + logbook × 30%"}</p>
        <p className="mt-1">{tr ? "Bu hesaplama veritabanındaki kuralla aynıdır. Girilen değerler yalnızca bu tarayıcıda taslak olarak saklanır; resmî not veya öğrenci bildirimi oluşturmaz." : "This matches the database rule. Entries are draft data stored only in this browser; they do not create an official grade or notify the student."}</p>
      </div>

      <section className="overflow-hidden rounded-[18px] bg-white shadow-[0_5px_16px_rgba(22,31,68,0.06)]" aria-labelledby="grades-heading">
        <div className="flex flex-col gap-4 px-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div><h2 id="grades-heading" className="text-xl font-bold text-[#202f69]">{tr ? "Öğrenci puanları" : "Student scores"}</h2><p className="mt-1 text-sm text-[#727986]">{tr ? `${visible.length} başvuru gösteriliyor` : `Showing ${visible.length} submissions`}</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="grade-search" className="sr-only">{tr ? "Öğrenci veya şirket ara" : "Search student or company"}</label>
            <input id="grade-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tr ? "Öğrenci veya şirket ara" : "Search student or company"} className="min-h-11 rounded-lg border border-[#c9ced9] px-4 text-sm outline-none focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5] sm:w-64" />
            <label htmlFor="grade-filter" className="sr-only">{tr ? "Puan durumuna göre filtrele" : "Filter by score status"}</label>
            <select id="grade-filter" value={filter} onChange={(event) => setFilter(event.target.value as Filter)} className="min-h-11 rounded-lg border border-[#c9ced9] px-4 text-sm text-[#38435d] outline-none focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5]">
              <option value="all">{tr ? "Tümü" : "All"}</option><option value="ready">{tr ? "İki puanı girilen" : "Both scores entered"}</option><option value="missing">{tr ? "Puanı eksik" : "Missing a score"}</option>
            </select>
          </div>
        </div>
        <div className="mx-6 border-t border-[#e1e3e9] lg:mx-8" />
        {message && <p role="status" className="px-6 pt-4 text-sm text-[#273a79] lg:px-8">{message}</p>}
        {visible.length === 0 ? <p className="px-6 py-12 text-center text-sm text-[#68728a]">{tr ? "Bu filtreye uygun başvuru bulunamadı." : "No submissions match this filter."}</p> : (
          <div className="overflow-x-auto px-6 pb-6 lg:px-8">
            <table className="w-full min-w-[890px] border-collapse text-left text-sm">
              <thead><tr className="border-b border-[#d9dce5] text-[#293963]"><th scope="col" className="py-4 pr-4">{tr ? "Öğrenci" : "Student"}</th><th scope="col" className="py-4 pr-4">{tr ? "Rapor / 100" : "Report / 100"}</th><th scope="col" className="py-4 pr-4">{tr ? "Günlük / 100" : "Logbook / 100"}</th><th scope="col" className="py-4 pr-4">{tr ? "Son puan" : "Final score"}</th><th scope="col" className="py-4 pr-4">{tr ? "Durum" : "Status"}</th><th scope="col" className="py-4">{tr ? "İşlem" : "Action"}</th></tr></thead>
              <tbody>{visible.map((submission) => {
                const draft = drafts[submission.id];
                const ready = isReady(submission, draft);
                const final = ready && draft ? (Number(draft.reportScore) * 0.7 + Number(draft.logbookScore) * 0.3).toFixed(1) : "—";
                return <tr key={submission.id} className="border-b border-[#eceef2] last:border-b-0">
                  <td className="py-5 pr-4"><p className="font-semibold text-[#202f69]">{submission.name}</p><p className="mt-1 text-xs text-[#777e8b]">{submission.studentNumber} · {submission.company}</p></td>
                  {(["reportScore", "logbookScore"] as const).map((field) => <td key={field} className="py-5 pr-4"><label className="sr-only" htmlFor={`${field}-${submission.id}`}>{submission.name} {field === "reportScore" ? (tr ? "rapor puanı" : "report score") : (tr ? "günlük puanı" : "logbook score")}</label><input id={`${field}-${submission.id}`} type="number" min="0" max="100" step="1" inputMode="numeric" disabled={field === "reportScore" ? !submission.report : !submission.logbook} value={draft?.[field] ?? ""} onChange={(event) => update(submission.id, field, event.target.value)} placeholder="—" className="h-10 w-24 rounded-lg border border-[#c9ced9] px-3 outline-none focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5] disabled:bg-[#f5f6f8]" /></td>)}
                  <td className="py-5 pr-4 text-lg font-bold text-[#202f69]">{final}</td>
                  <td className="py-5 pr-4"><span className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${ready ? "bg-[#e9f6ef] text-[#216b44]" : "bg-[#fff7e8] text-[#8b611c]"}`}>{ready ? (tr ? "Taslak hazır" : "Draft ready") : (tr ? "Puan eksik" : "Score missing")}</span></td>
                  <td className="py-5"><div className="flex items-center gap-3"><button type="button" onClick={() => save(submission)} disabled={!draft} className="rounded-lg bg-[#212f6b] px-3 py-2 text-xs font-semibold text-white hover:bg-[#304389] disabled:cursor-not-allowed disabled:opacity-40">{tr ? "Kaydet" : "Save"}</button><Link href={`/evaluator/evaluation/${submission.id}`} className="font-semibold text-[#273a79] hover:underline">{tr ? "Detay" : "Details"}</Link></div></td>
                </tr>;
              })}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
