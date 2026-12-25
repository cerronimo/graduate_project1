"use client";

import Link from "next/link";
import { saveAdvisorDecision } from "@/app/advisor/actions";
import { useAdvisorLanguage } from "@/app/advisor/language-context";
import DecisionPanel from "@/components/review/decision-panel";
import DocumentChecklist from "@/components/review/document-checklist";
import History from "@/components/review/history";
import Progress from "@/components/review/progress";
import type { AdvisorApplicationDetail } from "@/lib/advisor/applications";
import { advisorDialogs } from "@/lib/advisor/dialog-text";
import { departmentLabel, formatDate } from "@/lib/advisor/format";
import { checklistContext, checklistItems, checklistStatus } from "@/lib/documents/checklist";
import { reviewStageInfo } from "@/lib/review/stage";
import { studentText } from "@/lib/student-translations";
import { Badge, Fields, Icon, muted, Panel } from "./ui";

export default function ApplicationDetail({ application }: { application: AdvisorApplicationDetail }) {
  const { language, t } = useAdvisorLanguage();
  const text = (value: string | null) => value?.trim() || t("Belirtilmemiş", "Not provided");
  // The listed areas are fixed form options; otherArea is the student's own text.
  const areas = [...(application.areas ?? []).map((area) => studentText(language, area)), application.otherArea?.trim()].filter(Boolean).join(", ");
  const stage = reviewStageInfo(application.stage);
  const entries = checklistStatus(checklistItems(checklistContext(application)), application.documentRows);
  const active = application.stage === "advisor";
  const documentsVerified = entries.every(({ item, state }) => !item.required || state === "verified");

  const note = active
    ? t("Başvuruyu onaylayıp koordinatöre iletin veya bir gerekçeyle reddedin.", "Approve the application and forward it to the coordinator, or reject it with a reason.")
    : application.stage === "coordinator"
      ? t("Bu başvuruyu onayladınız. Şu anda koordinatör incelemesinde.", "You approved this application. It is now with the coordinator.")
      : application.stage === "unknown"
        ? t("Bu başvuru için danışman onay kaydı bulunamadı. STAMS yöneticisiyle iletişime geçin.", "No advisor approval record was found for this application. Contact the STAMS administrator.")
        : t("Bu başvuru artık danışman incelemesi beklemiyor.", "This application is no longer awaiting advisor review.");

  return (
    <>
      <Link href="/advisor" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-[#25346c] hover:underline"><Icon name="back" size={17} />{t("Başvurulara Dön", "Back to Applications")}</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em] text-[#202c61]">{t("Başvuru İnceleme", "Application Review")}</h1>
          <p className={`mt-1.5 text-sm ${muted}`}>{text(application.student_name)} <span aria-hidden="true">·</span> {text(application.student_number)}</p>
        </div>
        <Badge tone={stage.tone}>{t(...stage.label)}</Badge>
      </div>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_310px] 2xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="grid min-w-0 gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title={t("Öğrenci Bilgileri", "Student Information")} icon="user">
              <Fields values={[
                [t("Öğrenci adı", "Student name"), text(application.student_name)],
                [t("Öğrenci numarası", "Student number"), text(application.student_number)],
                [t("Bölüm", "Department"), text(departmentLabel(application.department, language))],
                [t("Akademik yıl", "Academic year"), text(application.academicYear)],
              ]} />
            </Panel>
            <Panel title={t("Staj Yeri", "Internship Placement")} icon="building">
              <Fields values={[
                [t("Şirket", "Company"), text(application.company_name)],
                [t("Hizmet alanı", "Service area"), text(application.serviceArea)],
                [t("Konum", "Location"), text(application.company_address)],
                [t("Şirket yetkilisi", "Company supervisor"), text(application.supervisor)],
                [t("Başlangıç tarihi", "Start date"), text(formatDate(application.start_date, language))],
                [t("Bitiş tarihi", "End date"), text(formatDate(application.end_date, language))],
                [t("İş günü", "Working days"), text(application.workingDays)],
                [t("Çalışma alanları", "Work areas"), text(areas)],
              ]} />
            </Panel>
          </div>

          <DocumentChecklist
            language={language}
            entries={entries}
            ready={application.documentsReady}
            verifyNote={t("Belgeleri koordinatör doğrular. Dosyaları buradan açabilirsiniz.", "The coordinator verifies documents. You can open the files here.")}
          />

          <DecisionPanel
            language={language}
            title={t("Danışman Kararı", "Advisor Decision")}
            note={note}
            active={active}
            approveLabel={t(...advisorDialogs.approve.button)}
            approveDialog={{ title: t(...advisorDialogs.approve.title), description: t(...advisorDialogs.approve.text), confirm: t(...advisorDialogs.approve.button) }}
            rejectDialog={{ title: t(...advisorDialogs.reject.title), description: t(...advisorDialogs.reject.text), confirm: t(...advisorDialogs.reject.button) }}
            decide={(decision, reason) => saveAdvisorDecision(application.id, decision, reason)}
          />

          <History language={language} createdAt={application.created_at} approvals={application.approvals} entries={entries} />
        </div>
        <Progress language={language} stage={application.stage} documentsVerified={documentsVerified} />
      </div>
    </>
  );
}
