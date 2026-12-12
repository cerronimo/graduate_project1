import SubmissionUpload from "@/components/student/submission-upload";
import { mockStudent, submissionDeadline } from "@/lib/mock/student";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Staj Raporu</h1>
        <p className="text-sm text-gray-500">
          Staj bitiminde hazırladığın raporu buradan teslim et.
        </p>
      </div>
      <SubmissionUpload
        title={`${mockStudent.departmentCode}400 Staj Raporu`}
        description="Firmada yaptığın çalışmaları anlatan rapor. Teslimden sonra değiştirilemez."
        accept=".pdf,.docx"
        maxSizeMb={10}
        deadline={submissionDeadline}
        rules={[
          "Rapor İngilizce yazılmalı ve kapak sayfası içermeli.",
          "Her bölüm firmada yapılan işle ilgili olmalı; kopya içerik kabul edilmez.",
          "Firma yetkilisinin imzası ve firma kaşesi son sayfada bulunmalı.",
          "Tercihen PDF olarak yükle.",
        ]}
      />
    </div>
  );
}
