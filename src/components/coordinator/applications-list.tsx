"use client";

import Link from "next/link";
import { useState } from "react";
import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { Badge, card, control, EmptyState, field, Icon, Metric, muted, outline } from "@/components/advisor/ui";
import { departmentLabel, formatDate } from "@/lib/advisor/format";
import { statusInfo } from "@/lib/advisor/status";
import type { CoordinatorApplication } from "@/lib/coordinator/applications";

// Lets "sirin" or "ISIK" match "Şirin" and "Işık".
const searchable = (value: string) =>
  value.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replaceAll("ı", "i");

export default function ApplicationsList({ applications, unavailable }: { applications: CoordinatorApplication[]; unavailable: number }) {
  const { language, t } = useCoordinatorLanguage();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const term = searchable(query.trim());
  const filtered = applications.filter((application) =>
    (status === "all" || application.status === status) &&
    [application.student_name, application.student_number, application.company_name].some((value) => searchable(value ?? "").includes(term)));
  const statuses = [...new Set(["pending", "approved", "rejected", "completed", ...applications.map((application) => application.status)])];
  const count = (value: string) => applications.filter((application) => application.status === value).length;
  const statusLabel = (value: string) => t(...statusInfo(value).label);
  const missing = t("Belirtilmemiş", "Not provided");
  const columns = [
    t("Öğrenci", "Student"),
    t("Bölüm", "Department"),
    t("Şirket", "Company"),
    t("Staj Tarihleri", "Internship Dates"),
    t("Mevcut Aşama", "Current Stage"),
    t("İşlem", "Action"),
  ];

  function clear() {
    setQuery("");
    setStatus("all");
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.035em] text-[#202c61]">{t("Koordinatör Başvuruları", "Coordinator Applications")}</h1>
        <p className={`mt-1.5 text-sm ${muted}`}>{t("Size atanan staj başvurularını görüntüleyin.", "View the internship applications assigned to you.")}</p>
      </div>
      {unavailable > 0 && (
        <p role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-[#fcf2df] p-3 text-sm text-[#754b12]">
          <Icon name="info" />{t(`Size atanan bazı başvurular yüklenemedi (${unavailable}). STAMS yöneticisiyle iletişime geçin.`, `Some applications assigned to you could not be loaded (${unavailable}). Contact the STAMS administrator.`)}
        </p>
      )}
      <dl aria-label={t("Başvuru özeti", "Application summary")} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label={t("Toplam Atanan", "Total Assigned")} value={applications.length + unavailable} icon="folder" />
        <Metric label={statusLabel("pending")} value={count("pending")} icon="clock" />
        <Metric label={statusLabel("completed")} value={count("completed")} icon="check" />
      </dl>
      {(applications.length > 0 || unavailable === 0) && (
        <section aria-labelledby="applications-title" className={`${card} mt-6 px-4 pt-4 pb-3 sm:px-5 sm:pt-5 xl:px-6`}>
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-[#e9ebf1] pb-4">
            <div>
              <h2 id="applications-title" className="text-lg font-bold tracking-tight">{t("Atanan Başvurular", "Assigned Applications")}</h2>
              <p aria-live="polite" className={`mt-0.5 text-sm ${muted}`}>{t(`${applications.length} başvurudan ${filtered.length} tanesi gösteriliyor`, `Showing ${filtered.length} of ${applications.length} applications`)}</p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
              <label className="relative grow">
                <span className="sr-only">{t("Öğrenci adı, öğrenci numarası veya şirkete göre ara", "Search by student name, student number, or company")}</span>
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#59647a]"><Icon name="search" size={16} /></span>
                <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Öğrenci, no veya şirket ara", "Search student, ID, or company")} className={`${field} w-full pr-3 pl-9 md:w-[224px] xl:w-[250px]`} />
              </label>
              <label className="relative max-w-full">
                <span className="sr-only">{t("Başvuru durumu", "Application status")}</span>
                <select value={status} onChange={(event) => setStatus(event.target.value)} className={`${field} w-full max-w-64 appearance-none truncate pr-9 pl-3`}>
                  <option value="all">{t("Tüm durumlar", "All statuses")}</option>
                  {statuses.map((value) => <option key={value} value={value}>{statusLabel(value)}</option>)}
                </select>
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[#59647a]"><Icon name="down" size={15} /></span>
              </label>
              <button type="button" onClick={clear} className={`${control} hover:bg-[#f1f3fa]`}>{t("Filtreleri temizle", "Clear filters")}</button>
            </div>
          </div>
          <p className={`flex items-start gap-2 py-3.5 text-sm ${muted}`}>
            <span className="mt-0.5"><Icon name="info" size={15} /></span>
            {t("Bu liste size atanan tüm başvuruları gösterir. Bir başvurunun burada olması danışmanın onayladığı anlamına gelmez.", "This list shows every application assigned to you. Being listed here does not mean the advisor has approved it.")}
          </p>
          {!applications.length ? (
            <EmptyState icon="folder" title={t("Atanmış başvuru yok", "No assigned applications")}>{t("Başvurular size atandığında burada görünecek.", "Applications will appear here when they are assigned to you.")}</EmptyState>
          ) : !filtered.length ? (
            <EmptyState icon="search" title={t("Eşleşen sonuç yok", "No matching results")} action={<button type="button" onClick={clear} className={outline}>{t("Filtreleri temizle", "Clear filters")}</button>}>{t("Başka bir arama deneyin veya durum filtresini değiştirin.", "Try another search or change the status filter.")}</EmptyState>
          ) : (
            <div tabIndex={0} role="region" aria-label={t("Kaydırılabilir başvuru sonuçları", "Scrollable application results")} className="overflow-x-auto rounded-sm">
              <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                <thead className="border-b border-[#e1e5ee] bg-[#f8f9fc] text-[#283559]">
                  <tr>{columns.map((column) => <th key={column} scope="col" className="px-2.5 py-3.5 font-semibold first:pl-3 last:pr-3 last:text-right">{column}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-[#e9ebf1]">
                  {filtered.map((application) => {
                    const name = application.student_name || t("İsimsiz öğrenci", "Unnamed student");
                    return (
                      <tr key={application.id} className="hover:bg-[#fafbfe]">
                        <th scope="row" className="px-2.5 py-[15px] pl-3 font-normal">
                          <span className="block font-semibold text-[#263366]">{name}</span>
                          <span className={`mt-0.5 block ${muted}`}>{application.student_number || missing}</span>
                        </th>
                        <td className={`px-2.5 py-[15px] ${muted}`}>{departmentLabel(application.department, language) || missing}</td>
                        <td className="px-2.5 py-[15px]">{application.company_name || missing}</td>
                        <td className={`px-2.5 py-[15px] whitespace-nowrap ${muted}`}>
                          {formatDate(application.start_date, language) || missing}
                          <span className="block">– {formatDate(application.end_date, language) || missing}</span>
                        </td>
                        <td className="px-2.5 py-[15px]"><Badge tone={statusInfo(application.status).tone}>{statusLabel(application.status)}</Badge></td>
                        <td className="py-2.5 pr-3 pl-2.5 text-right">
                          <Link href={`/coordinator/applications/${application.id}`} aria-label={t(`${name} adlı öğrencinin başvurusunu incele`, `Review ${name}'s application`)} className={outline}>{t("İncele", "Review")}<Icon name="chevron" size={14} /></Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
