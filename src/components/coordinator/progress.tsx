"use client";

import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { Icon, muted, Panel } from "@/components/advisor/ui";

type Text = [tr: string, en: string];

const steps: { name: Text; role: Text }[] = [
  { name: ["Gönderildi", "Submitted"], role: ["Öğrenci", "Student"] },
  { name: ["Danışman İncelemesi", "Advisor Review"], role: ["Danışman", "Advisor"] },
  { name: ["Koordinatör İncelemesi", "Coordinator Review"], role: ["Koordinatör", "Coordinator"] },
  { name: ["Belgeler", "Documents"], role: ["Belgeler modülü", "Documents module"] },
  { name: ["Staj", "Internship"], role: ["Öğrenci", "Student"] },
];

type StepState = "complete" | "current" | "upcoming" | "unknown";

const labels: Record<StepState, Text> = {
  complete: ["Tamamlandı", "Complete"],
  current: ["Mevcut aşama", "Current stage"],
  upcoming: ["Sırada", "Upcoming"],
  unknown: ["Kayıt yok", "Not recorded"],
};
const idleMarker = "border-[#dce1ec] bg-[#f5f6fa] text-[#566176]";
const markerStyles: Record<StepState, string> = {
  complete: "border-[#d8ebe1] bg-[#e7f4ed] text-[#205b42]",
  current: "border-[#222e65] bg-[#222e65] text-white",
  upcoming: idleMarker,
  unknown: idleMarker,
};

// Only "pending" identifies a stage today. Other statuses do not say who
// decided, so the later steps are shown as not recorded instead of guessed.
function stepState(index: number, status: string): StepState {
  if (index === 0) return "complete";
  if (status !== "pending") return "unknown";
  return index === 1 ? "current" : "upcoming";
}

export default function Progress({ status }: { status: string }) {
  const { t } = useCoordinatorLanguage();
  return (
    <Panel title={t("Staj Süreci", "Internship Progress")} icon="clock">
      <ol>
        {steps.map((step, index) => {
          const state = stepState(index, status);
          return (
            <li key={step.name[1]} aria-current={state === "current" ? "step" : undefined} className="relative flex gap-3 pb-4 last:pb-0">
              {index < steps.length - 1 && <span aria-hidden="true" className="absolute top-7 bottom-0 left-[13px] w-px bg-[#dce1ec]" />}
              <span aria-hidden="true" className={`relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold ${markerStyles[state]}`}>
                {state === "complete" ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <div><p className="text-sm font-semibold">{t(...step.name)}</p><p className={`mt-0.5 text-sm ${muted}`}>{t(...step.role)} · {t(...labels[state])}</p></div>
            </li>
          );
        })}
      </ol>
      <p className={`mt-4 border-t border-[#e9ebf1] pt-3 text-sm ${muted}`}>
        {status === "pending"
          ? t("Belge yükleme ve doğrulama kendi modüllerinde yapılır.", "Document uploads and verification are handled in their own modules.")
          : t("STAMS aşama kararlarını henüz ayrı ayrı kaydetmiyor.", "STAMS does not record individual stage decisions yet.")}
      </p>
    </Panel>
  );
}
