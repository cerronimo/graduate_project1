"use client";

import Link from "next/link";
import { useAdvisorLanguage } from "@/app/advisor/language-context";
import type { AdvisorApplicationDetail } from "@/lib/advisor/applications";
import { departmentLabel, formatDate, formatTimestamp } from "@/lib/advisor/format";
import { studentText } from "@/lib/student-translations";
import Progress from "./progress";
import { Badge, Fields, Icon, muted, outline, Panel, primary, StatusBadge } from "./ui";

export default function ApplicationDetail({ application }: { application: AdvisorApplicationDetail }) {
  const { language, t } = useAdvisorLanguage();
  const text = (value: string | null) => value?.trim() || t("Belirtilmemiş", "Not provided");
  // The listed areas are fixed form options; otherArea is the student's own text.
  const areas = [...(application.areas ?? []).map((area) => studentText(language, area)), application.otherArea?.trim()].filter(Boolean).join(", ");
  const pending = application.status === "pending";

  return (
    <>
      <Link href="/advisor" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-semibold text-[#25346c] hover:underline"><Icon name="back" size={17} />{t("Başvurulara Dön", "Back to Applications")}</Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em] text-[#202c61]">{t("Başvuru İnceleme", "Application Review")}</h1>
          <p className={`mt-1.5 text-sm ${muted}`}>{text(application.student_name)} <span aria-hidden="true">·</span> {text(application.student_number)}</p>
        </div>
        <StatusBadge status={application.status} />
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

          <Panel title={t("Belgeler", "Documents")} icon="file">
            <div className="rounded-xl border border-[#e3e6ed] bg-[#fafbfe] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-sm font-bold">{t("Staj Kabul Yazısı", "Internship Acceptance Letter")}</h3>
                <Badge tone="gray">{t("Henüz mevcut değil", "Not available yet")}</Badge>
              </div>
              <p id="document-note" className={`mt-3 text-sm ${muted}`}>{t("Belge inceleme henüz STAMS'a bağlı olmadığı için bu işlemler devre dışı.", "Document review is not connected to STAMS yet, so these actions are disabled.")}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" disabled aria-describedby="document-note" className={outline}><Icon name="eye" size={16} />{t("Belgeyi görüntüle", "View document")}</button>
                <button type="button" disabled aria-describedby="document-note" className={outline}><Icon name="check" size={16} />{t("Doğrulandı olarak işaretle", "Mark as verified")}</button>
                <button type="button" disabled aria-describedby="document-note" className={outline}>{t("Düzeltme iste", "Request correction")}</button>
              </div>
            </div>
          </Panel>

          <Panel title={t("Danışman Kararı", "Advisor Decision")} icon="grid">
            <p id="decision-note" className={`text-sm ${muted}`}>
              {pending
                ? t("Danışman kararları henüz etkin değil. Başvuruyu okuyabilirsiniz ancak buradan onaylayamaz veya reddedemezsiniz.", "Advisor decisions are not enabled yet. You can read the application, but you cannot approve or reject it here.")
                : t("Bu başvuru artık danışman incelemesi beklemiyor.", "This application is no longer awaiting advisor review.")}
            </p>
            {pending && (
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" disabled aria-describedby="decision-note" className={primary}>{t("Onayla ve ilet", "Approve and forward")}<Icon name="arrow" size={16} /></button>
                <button type="button" disabled aria-describedby="decision-note" className={outline}>{t("Başvuruyu reddet", "Reject application")}</button>
              </div>
            )}
          </Panel>

          <Panel title={t("İşlem Geçmişi", "Activity History")} icon="clock">
            <div className="flex flex-wrap justify-between gap-x-3 gap-y-1">
              <p className="text-sm font-semibold">{t("Başvuru gönderildi", "Application submitted")}</p>
              <time dateTime={application.created_at} className={`text-sm ${muted}`}>{formatTimestamp(application.created_at, language)}</time>
            </div>
            <p className={`mt-0.5 text-sm ${muted}`}>{t("Öğrenci", "Student")}</p>
          </Panel>
        </div>
        <Progress status={application.status} />
      </div>
    </>
  );
}
