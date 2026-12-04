import SubmissionUpload from "@/components/student/submission-upload";
import { mockInternship, submissionDeadline } from "@/lib/mock/student";

export default function LogbookPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Logbook</h1>
        <p className="text-sm text-gray-500">
          Staj boyunca doldurduğun günlük çalışma defterini buradan teslim et.
        </p>
      </div>
      <SubmissionUpload
        title="Staj Logbook (Günlük Çalışma Defteri)"
        description={`${mockInternship.workingDays} iş gününün her biri için yapılan işler yazılmış olmalı.`}
        accept=".pdf"
        maxSizeMb={15}
        deadline={submissionDeadline}
        rules={[
          "Her iş günü için ayrı kayıt bulunmalı.",
          "Her sayfa firma yetkilisi tarafından imzalanmalı.",
          "Tüm sayfaları tek bir PDF dosyası olarak tara.",
        ]}
      />
    </div>
  );
}
