"use client";

import Link from "next/link";
import type { AssignedSubmission } from "@/lib/mock/evaluator";
import { assignedSubmissions } from "@/lib/mock/evaluator";
import { useEvaluatorLanguage } from "./language-context";

export default function SubmissionPicker({ kind, submissions }: {
  kind: "evaluation" | "review";
  submissions: AssignedSubmission[];
}) {
  const language = useEvaluatorLanguage();
  const tr = language === "tr";
  const title = kind === "evaluation"
    ? (tr ? "Başvuru Değerlendirme" : "Submission Evaluation")
    : (tr ? "Rapor ve Günlük İnceleme" : "Reports and Logbooks");
  const route = kind === "evaluation" ? "evaluation" : "review";

  return (
    <div className="space-y-6 text-[#17213a]">
      <div>
        <h1 className="text-2xl font-bold text-[#202f69] sm:text-3xl">{title}</h1>
        <p className="mt-2 text-[#626a7b]">{tr ? "İşlem yapmak için bir başvuru seçin." : "Choose a submission to continue."}</p>
      </div>
      <section className="rounded-[18px] bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-[#202f69]">{tr ? "Size atanan başvurular" : "Your assigned submissions"}</h2>
        {submissions.length ? (
          <ul className="mt-4 divide-y divide-[#eceef2]">
            {submissions.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div><p className="font-semibold">{item.name}</p><p className="text-sm text-[#626a7b]">{item.studentNumber} · {item.company}</p></div>
                <Link href={`/evaluator/${route}/${item.id}`} className="rounded-lg bg-[#212f6b] px-4 py-2 text-sm font-semibold text-white hover:bg-[#304389]">{tr ? "Aç" : "Open"}</Link>
              </li>
            ))}
          </ul>
        ) : <p className="mt-4 text-sm text-[#626a7b]">{tr ? "Henüz size atanmış bir başvuru yok." : "No submissions have been assigned to you yet."}</p>}
      </section>
      <section className="rounded-[18px] border border-[#dce2f5] bg-[#f4f6fc] p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#202f69]">{tr ? "Örnek ekran" : "Sample preview"}</h2>
        <p className="mt-2 text-sm text-[#626a7b]">{tr ? "Gerçek başvurudan bağımsız örnek verilerle sayfayı inceleyebilirsiniz." : "Explore this page using sample data separate from real submissions."}</p>
        <Link href={`/evaluator/${route}/${assignedSubmissions[0].id}`} className="mt-4 inline-block rounded-lg border border-[#212f6b] px-4 py-2 text-sm font-semibold text-[#212f6b] hover:bg-white">{tr ? "Örneği aç" : "Open sample"}</Link>
      </section>
    </div>
  );
}
