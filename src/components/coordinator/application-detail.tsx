"use client";

import Link from "next/link";
import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { Badge, Fields, Icon, muted, Panel } from "@/components/advisor/ui";
import { departmentLabel, formatDate, formatTimestamp } from "@/lib/advisor/format";
import { statusInfo } from "@/lib/advisor/status";
import type { CoordinatorApplicationDetail } from "@/lib/coordinator/applications";
import { studentText } from "@/lib/student-translations";
import DecisionPanel from "./decision-panel";
import Progress from "./progress";

export default function ApplicationDetail({ application }: { application: CoordinatorApplicationDetail }) {
  const { language, t } = useCoordinatorLanguage();
  const text = (value: string | null) => value?.trim() || t("Belirtilmemiş", "Not provided");
  // The listed areas are fixed form options; otherArea is the student's own text.
  const areas = [...(application.areas ?? []).map((area) => studentText(language, area)), application.otherArea?.trim()].filter(Boolean).join(", ");
  const stage = statusInfo(application.status);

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

          {/* STAMS has no advisor decision data yet, so the design's "Recorded Advisor Decision" panel is left out. */}
          <DecisionPanel status={application.status} />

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
