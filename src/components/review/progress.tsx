"use client";

import { Icon, muted, Panel } from "@/components/advisor/ui";
import type { ReviewStage } from "@/lib/review/stage";

type Text = [tr: string, en: string];

const steps: { name: Text; role: Text }[] = [
  { name: ["Başvuru ve Belgeler", "Application and Documents"], role: ["Öğrenci", "Student"] },
  { name: ["Danışman İncelemesi", "Advisor Review"], role: ["Danışman", "Advisor"] },
  { name: ["Belge Doğrulama", "Document Verification"], role: ["Koordinatör", "Coordinator"] },
  { name: ["Koordinatör Onayı", "Coordinator Approval"], role: ["Koordinatör", "Coordinator"] },
  { name: ["Staj", "Internship"], role: ["Öğrenci", "Student"] },
];

type StepState = "complete" | "current" | "upcoming" | "rejected" | "unknown";

const labels: Record<StepState, Text> = {
  complete: ["Tamamlandı", "Complete"],
  current: ["Mevcut aşama", "Current stage"],
  upcoming: ["Sırada", "Upcoming"],
  rejected: ["Reddedildi", "Rejected"],
  unknown: ["Kayıt yok", "Not recorded"],
};
const idleMarker = "border-[#dce1ec] bg-[#f5f6fa] text-[#566176]";
const markerStyles: Record<StepState, string> = {
  complete: "border-[#d8ebe1] bg-[#e7f4ed] text-[#205b42]",
  current: "border-[#222e65] bg-[#222e65] text-white",
  upcoming: idleMarker,
  rejected: "border-[#f1c9ce] bg-[#fbeaec] text-[#942c39]",
  unknown: idleMarker,
};

// Index of the current step for each stage; documentsVerified moves the
// coordinator from verification to the final decision.
function stepState(index: number, stage: ReviewStage, documentsVerified: boolean): StepState {
  const current = {
    advisor: 1,
    coordinator: documentsVerified ? 3 : 2,
    approved: 4,
    completed: 5,
    rejected_advisor: 1,
    rejected_coordinator: 3,
  }[stage as string];
  if (current === undefined) return index === 0 ? "complete" : "unknown";
  if (index < current) return "complete";
  if (index === current) return stage.startsWith("rejected") ? "rejected" : "current";
  return stage.startsWith("rejected") ? "unknown" : "upcoming";
}

export default function Progress({ language, stage, documentsVerified }: { language: "tr" | "en"; stage: ReviewStage; documentsVerified: boolean }) {
  const t = (text: Text) => text[language === "tr" ? 0 : 1];
  return (
    <Panel title={t(["Staj Süreci", "Internship Progress"])} icon="clock">
      <ol>
        {steps.map((step, index) => {
          const state = stepState(index, stage, documentsVerified);
          return (
            <li key={step.name[1]} aria-current={state === "current" ? "step" : undefined} className="relative flex gap-3 pb-4 last:pb-0">
              {index < steps.length - 1 && <span aria-hidden="true" className="absolute top-7 bottom-0 left-[13px] w-px bg-[#dce1ec]" />}
              <span aria-hidden="true" className={`relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${markerStyles[state]}`}>
                {state === "complete" ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <div><p className="text-sm font-semibold">{t(step.name)}</p><p className={`mt-0.5 text-sm ${muted}`}>{t(step.role)} · {t(labels[state])}</p></div>
            </li>
          );
        })}
      </ol>
      <p className={`mt-4 border-t border-[#e9ebf1] pt-3 text-sm ${muted}`}>{t(["Diğer rollerin yönettiği aşamalar salt okunurdur.", "Stages managed by other roles are read-only."])}</p>
    </Panel>
  );
}
