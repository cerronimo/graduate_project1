"use client";

import SubmissionUpload from "@/components/student/submission-upload";
import { mockInternship, submissionDeadline } from "@/lib/mock/student";
import { useStudentLanguage } from "../language-context";
import { studentText } from "@/lib/student-translations";

export default function LogbookPage() {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Logbook")}</h1>
        <p className="text-sm text-gray-500">
          {t("Staj boyunca doldurduğun günlük çalışma defterini buradan teslim et.")}
        </p>
      </div>
      <SubmissionUpload
        title={t("Staj Logbook (Günlük Çalışma Defteri)")}
        description={language === "tr" ? `${mockInternship.workingDays} iş gününün her biri için yapılan işler yazılmış olmalı.` : `Describe the work completed on each of the ${mockInternship.workingDays} working days.`}
        accept=".pdf"
        maxSizeMb={15}
        deadline={submissionDeadline}
        rules={[
          t("Her iş günü için ayrı kayıt bulunmalı."),
          t("Her sayfa firma yetkilisi tarafından imzalanmalı."),
          t("Tüm sayfaları tek bir PDF dosyası olarak tara."),
        ]}
      />
    </div>
  );
}
