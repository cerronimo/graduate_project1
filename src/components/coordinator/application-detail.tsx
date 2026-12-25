"use client";

import Link from "next/link";
import { saveCoordinatorDecision, saveDocumentVerification } from "@/app/coordinator/actions";
import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { Badge, Fields, Icon, muted, Panel } from "@/components/advisor/ui";
import DecisionPanel from "@/components/review/decision-panel";
import DocumentChecklist from "@/components/review/document-checklist";
import History from "@/components/review/history";
import Progress from "@/components/review/progress";
import { departmentLabel, formatDate, formatTimestamp } from "@/lib/advisor/format";
import type { CoordinatorApplicationDetail } from "@/lib/coordinator/applications";
import { blockingItems, checklistContext, checklistItems, checklistStatus, itemTitles } from "@/lib/documents/checklist";
import { reviewStageInfo } from "@/lib/review/stage";
import { studentText } from "@/lib/student-translations";

export default function ApplicationDetail({ application }: { application: CoordinatorApplicationDetail }) {
  const { language, t } = useCoordinatorLanguage();
  const text = (value: string | null) => value?.trim() || t("Belirtilmemiş", "Not provided");
  // The listed areas are fixed form options; otherArea is the student's own text.
  const areas = [...(application.areas ?? []).map((area) => studentText(language, area)), application.otherArea?.trim()].filter(Boolean).join(", ");
  const stage = reviewStageInfo(application.stage);
  const context = checklistContext(application);
  const entries = checklistStatus(checklistItems(context), application.documentRows);
  const unverified = blockingItems(entries, "verified");
  const active = application.stage === "coordinator";
  const advisorDecision = application.approvals.find((row) => row.approval_stage === "advisor" && row.status !== "pending");
  // Mirrors the database: document rows and files open for the coordinator only after advisor approval.
  const advisorApproved = advisorDecision?.status === "approved";
  const pick = (value: [string, string]) => value[language === "tr" ? 0 : 1];

  const note = active
    ? unverified.length
      ? t(`Son onay için tüm zorunlu belgeler doğrulanmalı. Doğrulanmayı bekleyen: ${unverified.map(({ item }) => pick(item.title)).join(", ")}.`, `Every required document must be verified before final approval. Still to verify: ${unverified.map(({ item }) => pick(item.title)).join(", ")}.`)
      : t("Tüm zorunlu belgeler doğrulandı. Başvuruyu onaylayın veya öğrencinin görebileceği bir gerekçeyle reddedin.", "All required documents are verified. Approve the application, or reject it with a reason the student can see.")
    : application.stage === "advisor"
      ? t("Bu başvuru henüz danışman incelemesinde. Danışman onayladığında burada karar verebilirsiniz.", "This application is still with the advisor. You can decide once the advisor approves it.")
      : t("Bu başvuru artık koordinatör incelemesi beklemiyor.", "This application is no longer awaiting coordinator review.");

  return (
    <>
      <Link href="/coordinator" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-[#25346c] hover:underline"><Icon name="back" size={17} />{t("Başvurulara Dön", "Back to Applications")}</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em] text-[#202c61]">{t("Koordinatör Başvuru İnceleme", "Coordinator Application Review")}</h1>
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

          {advisorDecision && (
            <Panel title={t("Kayıtlı Danışman Kararı", "Recorded Advisor Decision")} icon="check">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone={advisorDecision.status === "approved" ? "green" : "rose"}>{advisorDecision.status === "approved" ? t("Onaylandı", "Approved") : t("Reddedildi", "Rejected")}</Badge>
                {advisorDecision.reviewed_at && <time dateTime={advisorDecision.reviewed_at} className={`text-sm ${muted}`}>{formatTimestamp(advisorDecision.reviewed_at, language)}</time>}
              </div>
              {advisorDecision.comment && <p className="mt-3 rounded-lg bg-[#f4f6fc] px-3 py-2 text-sm wrap-anywhere">{advisorDecision.comment}</p>}
            </Panel>
          )}

          {advisorApproved ? (
            <DocumentChecklist
              language={language}
              entries={entries}
              ready={application.documentsReady}
              verify={active ? (documentId, decision, reason) => saveDocumentVerification(application.id, documentId, decision, reason) : undefined}
              verifyNote={active ? t("Her dosyayı açıp kontrol ettikten sonra doğrulayın.", "Open and check each file before verifying it.") : undefined}
            />
          ) : (
            // Document rows and files are not readable for the coordinator before advisor approval.
            <Panel title={t("Belgeler", "Documents")} icon="file">
              <p className={`text-sm ${muted}`}>{t("Belgeler danışman onayından sonra görüntülenebilir.", "Documents become available after advisor approval.")}</p>
            </Panel>
          )}

          <DecisionPanel
            language={language}
            title={t("Koordinatör Kararı", "Coordinator Decision")}
            note={note}
            active={active}
            approveLabel={t("Son onayı ver", "Give final approval")}
            approveBlocked={unverified.length > 0 || !application.documentsReady}
            approveDialog={{
              title: t("Başvuruya son onay verilsin mi?", "Give final approval?"),
              description: t("Tüm zorunlu belgeler doğrulandı. Başvuru Onaylandı olarak işaretlenecek ve öğrenci staja başlayabilecek.", "All required documents are verified. The application will be marked Approved and the student can start the internship."),
              confirm: t("Son onayı ver", "Give final approval"),
            }}
            rejectDialog={{
              title: t("Başvuru reddedilsin mi?", "Reject application?"),
              description: t("Bu başvuru Koordinatör Tarafından Reddedildi olarak işaretlenecek. Yazdığınız gerekçe öğrenciye gösterilecek ve karar geçmişine kaydedilecek.", "This application will be marked Rejected by Coordinator. The reason you enter will be visible to the student and recorded in the decision history."),
              confirm: t("Başvuruyu reddet", "Reject application"),
            }}
            decide={(decision, reason) => saveCoordinatorDecision(application.id, decision, reason)}
            describeMissing={(keys) => itemTitles(keys, language, context)}
          />

          <History language={language} createdAt={application.created_at} approvals={application.approvals} entries={entries} />
        </div>
        <Progress language={language} stage={application.stage} documentsVerified={unverified.length === 0} />
      </div>
    </>
  );
}
