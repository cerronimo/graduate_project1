"use client";

import SubmissionUpload from "@/components/student/submission-upload";
import { mockStudent, submissionDeadline } from "@/lib/mock/student";
import { useStudentLanguage } from "../language-context";
import { studentText } from "@/lib/student-translations";

export default function ReportsPage() {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Staj Raporu")}</h1>
        <p className="text-sm text-gray-500">
          {t("Staj bitiminde hazırladığın raporu buradan teslim et.")}
        </p>
      </div>
      <SubmissionUpload
        title={`${mockStudent.departmentCode}400 ${t("Staj Raporu")}`}
        description={t("Firmada yaptığın çalışmaları anlatan rapor. Teslimden sonra değiştirilemez.")}
        accept=".pdf,.docx"
        maxSizeMb={10}
        deadline={submissionDeadline}
        rules={[
          t("Rapor İngilizce yazılmalı ve kapak sayfası içermeli."),
          t("Her bölüm firmada yapılan işle ilgili olmalı; kopya içerik kabul edilmez."),
          t("Firma yetkilisinin imzası ve firma kaşesi son sayfada bulunmalı."),
          t("Tercihen PDF olarak yükle."),
        ]}
      />
    </div>
  );
}
