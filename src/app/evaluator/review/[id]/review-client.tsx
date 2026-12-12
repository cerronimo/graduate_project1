"use client";

import Link from "next/link";
import { useState } from "react";
import type { AssignedSubmission } from "@/lib/mock/evaluator";
import type { ReviewDetails } from "@/lib/mock/evaluator-review";
import { useEvaluatorLanguage } from "../../language-context";

type Tab = "report" | "logbook";

export default function ReviewClient({ submission, details, sample }: { submission: AssignedSubmission; details: ReviewDetails; sample: boolean }) {
  const language = useEvaluatorLanguage();
  const tr = language === "tr";
  const [tab, setTab] = useState<Tab>("report");
  const [search, setSearch] = useState("");
  const entries = submission.logbook ? details.entries : [];
  const filteredEntries = entries.filter((entry) => `${entry.date} ${entry.work.tr} ${entry.work.en}`.toLocaleLowerCase(language === "tr" ? "tr-TR" : "en-GB").includes(search.trim().toLocaleLowerCase(language === "tr" ? "tr-TR" : "en-GB")));
  const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(tr ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  }

  return (
    <div className="space-y-7 text-[#17213a]">
      <div>
        <Link href="/evaluator/assigned" className="inline-flex items-center gap-2 text-sm font-semibold text-[#334580] hover:underline">← {tr ? "Atanan başvurulara dön" : "Back to assigned submissions"}</Link>
        <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#202f69] sm:text-3xl">{tr ? "Rapor ve Günlük İnceleme" : "Reports and Logbooks"}</h1>
            <p className="mt-2 text-[#626a7b]">{tr ? "Öğrencinin staj teslimlerini ve günlük kayıtlarını gözden geçirin." : "Review the student’s internship submission and logbook entries."}</p>
          </div>
          <span className="rounded-full bg-[#e9edfb] px-4 py-2 text-xs font-semibold text-[#263b82]">{sample ? (tr ? "Tasarım önizlemesi · örnek veri" : "Design preview · sample data") : (tr ? "Gerçek başvuru · belge bağlantısı bekleniyor" : "Assigned submission · documents not connected yet")}</span>
        </div>
      </div>

      <section className="flex flex-wrap items-center justify-between gap-5 rounded-[18px] bg-white p-6 shadow-[0_5px_16px_rgba(22,31,68,0.06)] sm:p-8" aria-labelledby="review-student">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6c7690]">{submission.id}</p>
          <h2 id="review-student" className="mt-2 text-xl font-bold text-[#202f69]">{submission.name}</h2>
          <p className="mt-1 text-sm text-[#68728a]">{submission.studentNumber} · {submission.department}</p>
          <p className="mt-3 text-sm text-[#48536e]">{submission.company} · {tr ? "Teslim" : "Submitted"}: {formatDate(submission.submittedAt)}</p>
        </div>
        <Link href={`/evaluator/evaluation/${submission.id}`} className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#212f6b] px-5 text-sm font-semibold text-white hover:bg-[#304389] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212f6b]">{tr ? "Değerlendirmeye geç →" : "Go to evaluation →"}</Link>
      </section>

      <section className="overflow-hidden rounded-[18px] bg-white shadow-[0_5px_16px_rgba(22,31,68,0.06)]" aria-labelledby="review-content">
        <div className="border-b border-[#e3e6ed] px-6 pt-6 sm:px-8">
          <h2 id="review-content" className="text-xl font-bold text-[#202f69]">{tr ? "Teslim içeriği" : "Submission content"}</h2>
          <div className="mt-5 flex gap-5" role="tablist" aria-label={tr ? "Teslim türü" : "Submission type"}>
            {(["report", "logbook"] as const).map((option) => (
              <button key={option} type="button" role="tab" id={`tab-${option}`} aria-controls={`panel-${option}`} aria-selected={tab === option} onClick={() => setTab(option)} className={`border-b-[3px] px-1 pb-3 text-sm font-semibold ${tab === option ? "border-[#212f6b] text-[#212f6b]" : "border-transparent text-[#737b8c] hover:text-[#212f6b]"}`}>
                {option === "report" ? (tr ? "Staj raporu" : "Internship report") : (tr ? "Staj günlüğü" : "Logbook")}
              </button>
            ))}
          </div>
        </div>

        {tab === "report" ? (
          <div role="tabpanel" id="panel-report" aria-labelledby="tab-report" className="space-y-6 p-6 sm:p-8">
            {submission.report ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-[#6c7690]">{tr ? "Rapor başlığı" : "Report title"}</p><h3 className="mt-2 text-lg font-bold text-[#202f69]">{details.title[language]}</h3></div>
                  <span className="rounded-full bg-[#e9f6ef] px-3 py-1.5 text-xs font-semibold text-[#216b44]">{tr ? "Teslim edildi" : "Submitted"}</span>
                </div>
                <div className="rounded-xl border border-[#e3e6ed] bg-[#fafbfe] p-5"><h4 className="font-semibold text-[#293963]">{tr ? "Rapor özeti" : "Report summary"}</h4><p className="mt-2 leading-7 text-[#48536e]">{details.summary[language]}</p></div>
                <div className="flex items-start gap-3 rounded-xl border border-[#dce2f5] bg-[#f4f6fc] p-5 text-sm leading-6 text-[#455375]"><span aria-hidden="true">ⓘ</span><p>{tr ? "Bu sayfa örnek içerik gösterir. Gerçek rapor dosyası ve önizlemesi, belge depolama bağlantısı tamamlandığında açılacak." : "This page shows sample content. The real report file and preview will be available after document storage is connected."}</p></div>
              </>
            ) : <p className="rounded-xl bg-[#fff7e8] p-5 text-sm text-[#8b611c]">{tr ? "Bu başvuru için staj raporu henüz teslim edilmedi." : "No internship report has been submitted for this application."}</p>}
          </div>
        ) : (
          <div role="tabpanel" id="panel-logbook" aria-labelledby="tab-logbook" className="space-y-6 p-6 sm:p-8">
            {submission.logbook ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#edf0fa] p-5"><p className="text-sm text-[#66718e]">{tr ? "Örnek kayıt sayısı" : "Sample entries"}</p><p className="mt-2 text-2xl font-bold text-[#202f69]">{entries.length}</p></div>
                  <div className="rounded-xl bg-[#edf0fa] p-5"><p className="text-sm text-[#66718e]">{tr ? "Örnek toplam saat" : "Sample total hours"}</p><p className="mt-2 text-2xl font-bold text-[#202f69]">{totalHours}</p></div>
                </div>
                <div><label htmlFor="entry-search" className="block text-sm font-semibold text-[#35415e]">{tr ? "Kayıtlarda ara" : "Search entries"}</label><input id="entry-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={tr ? "Tarih veya yapılan iş" : "Date or work description"} className="mt-2 min-h-11 w-full rounded-lg border border-[#c9ced9] px-4 text-sm outline-none focus:border-[#212f6b] focus:ring-2 focus:ring-[#dce2f5] sm:max-w-sm" /></div>
                {filteredEntries.length ? <div className="space-y-3">{filteredEntries.map((entry) => <article key={entry.date} className="rounded-xl border border-[#e3e6ed] p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-[#202f69]">{formatDate(entry.date)}</h3><span className="rounded-full bg-[#edf0fa] px-3 py-1 text-xs font-semibold text-[#273a79]">{entry.hours} {tr ? "saat" : "hours"}</span></div><p className="mt-3 text-sm leading-6 text-[#48536e]">{entry.work[language]}</p></article>)}</div> : <p className="rounded-xl bg-[#f4f6fc] p-5 text-sm text-[#58647e]">{tr ? "Aramanızla eşleşen kayıt yok." : "No entries match your search."}</p>}
                <p className="text-xs text-[#737b8c]">{tr ? "Gösterilen günlük kayıtları tasarım amaçlı örnektir; gerçek kayıtlar henüz bağlanmadı." : "These logbook entries are sample content for the design; real entries are not connected yet."}</p>
              </>
            ) : <div className="rounded-xl bg-[#fff7e8] p-5 text-sm text-[#8b611c]">{tr ? "Bu başvuru için staj günlüğü henüz teslim edilmedi." : "No logbook has been submitted for this application."}</div>}
          </div>
        )}
      </section>
    </div>
  );
}
