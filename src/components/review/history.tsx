"use client";

import { muted, Panel } from "@/components/advisor/ui";
import { formatTimestamp } from "@/lib/advisor/format";
import type { ChecklistEntry } from "@/lib/documents/checklist";
import type { ApprovalRow } from "@/lib/review/stage";

type Event = { at: string; title: string; actor: string; note?: string | null };

/** Submission, stage decisions and document checks, oldest first. */
export default function History({ language, createdAt, approvals, entries }: {
  language: "tr" | "en";
  createdAt: string;
  approvals: ApprovalRow[];
  entries: ChecklistEntry[];
}) {
  const t = (tr: string, en: string) => (language === "tr" ? tr : en);
  const student = t("Öğrenci", "Student");
  const advisorApproval = approvals.find((row) => row.approval_stage === "advisor");

  // The advisor approval row is created when the student submits.
  const events: Event[] = [{ at: advisorApproval?.created_at ?? createdAt, title: t("Başvuru gönderildi", "Application submitted"), actor: student }];

  for (const row of approvals) {
    if (row.status === "pending" || !row.reviewed_at) continue;
    const advisor = row.approval_stage === "advisor";
    const approved = row.status === "approved";
    events.push({
      at: row.reviewed_at,
      actor: advisor ? t("Danışman", "Advisor") : t("Koordinatör", "Coordinator"),
      title: advisor
        ? approved ? t("Danışman onayladı ve koordinatöre iletti", "Advisor approved and forwarded to the coordinator") : t("Danışman reddetti", "Advisor rejected")
        : approved ? t("Koordinatör son onayı verdi", "Coordinator gave final approval") : t("Koordinatör reddetti", "Coordinator rejected"),
      note: row.comment,
    });
  }

  for (const { item, document } of entries) {
    if (!document?.verified_at || document.verification_status === "pending") continue;
    const name = item.title[language === "tr" ? 0 : 1];
    events.push({
      at: document.verified_at,
      actor: t("Koordinatör", "Coordinator"),
      title: document.verification_status === "verified" ? t(`Belge doğrulandı: ${name}`, `Document verified: ${name}`) : t(`Belge düzeltmesi istendi: ${name}`, `Document correction requested: ${name}`),
      note: document.rejection_reason,
    });
  }

  events.sort((a, b) => a.at.localeCompare(b.at));

  return (
    <Panel title={t("İşlem Geçmişi", "Activity History")} icon="clock">
      <ol className="grid gap-3">
        {events.map((event, index) => (
          <li key={`${event.at}-${index}`}>
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
              <p className="text-sm font-semibold">{event.title}</p>
              <time dateTime={event.at} className={`text-sm ${muted}`}>{formatTimestamp(event.at, language)}</time>
            </div>
            <p className={`mt-0.5 text-sm ${muted}`}>{event.actor}</p>
            {event.note && <p className="mt-1 rounded-lg bg-[#f4f6fc] px-3 py-2 text-sm wrap-anywhere">{event.note}</p>}
          </li>
        ))}
      </ol>
    </Panel>
  );
}
