"use client";

import { useState } from "react";
import { mockStudent, mockInternship } from "@/lib/mock/student";
import {
  trainingConfig,
  acceptanceTemplates,
  insuranceTemplate,
} from "@/lib/config/training";
import UploadCard, {
  toUploaded,
  validateFile,
  type UploadedFile,
} from "./upload-card";

type DocItem = {
  key: string;
  title: string;
  description: string;
  required: boolean;
  templateHref?: string | null;
  showTemplate?: boolean;
};

const total = mockInternship.workingDays * trainingConfig.dailyFeeTL;

const documents: DocItem[] = [
  {
    key: "acceptance",
    title: "Internship Acceptance Form (Staj Kabul Formu)",
    description: `${mockStudent.departmentCode} bölümüne ait formu indir, firmaya doldurtup imza ve kaşe ile onaylat, taranmış halini yükle.`,
    required: true,
    templateHref: acceptanceTemplates[mockStudent.departmentCode] ?? null,
    showTemplate: true,
  },
  {
    key: "insurance",
    title: "Insurance Form (Staj Sigorta Formu)",
    description:
      "Tüm öğrenciler doldurmak zorunda. Sigorta işlemleri üniversite tarafından yapılır.",
    required: true,
    templateHref: insuranceTemplate,
    showTemplate: true,
  },
  {
    key: "photo",
    title: "Vesikalık Fotoğraf (3 adet)",
    description: "Fotokopi olmayan, güncel vesikalık fotoğraflar (taranmış hali).",
    required: true,
  },
  {
    key: "id-copy",
    title: "Nüfus Cüzdanı veya Pasaport Fotokopisi",
    description: "Kimliğin ön ve arka yüzü.",
    required: true,
  },
  ...(mockStudent.isTurkishCitizen
    ? [
        {
          key: "provizyon",
          title: "E-Devlet Provizyon (Müstehak) Sorgu Sonucu",
          description:
            "Sadece TC vatandaşları için. sgk.gov.tr üzerinden alınan sorgu sonuç belgesi.",
          required: true,
        },
      ]
    : []),
  {
    key: "bank-receipt",
    title: `Banka Dekontu (${trainingConfig.bankName})`,
    description: `Her iş günü için ${trainingConfig.dailyFeeTL} TL (${trainingConfig.feeEffectiveFrom} tarihinden itibaren geçerli). Başvurundaki ${mockInternship.workingDays} iş günü için toplam ${total.toLocaleString("tr-TR")} TL yatırılmalı.`,
    required: true,
  },
];

const MAX_SIZE_MB = 5;
const ACCEPTED = ".pdf,.jpg,.jpeg,.png";

export default function DocumentsList() {
  const [files, setFiles] = useState<Record<string, UploadedFile>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSelect(key: string, file: File) {
    const message = validateFile(file, ACCEPTED, MAX_SIZE_MB);
    setErrors((prev) => ({ ...prev, [key]: message }));
    if (message) return;
    // TODO: Backend hazır olunca dosya Supabase Storage'a yüklenecek.
    setFiles((prev) => ({ ...prev, [key]: toUploaded(file) }));
  }

  function remove(key: string) {
    setFiles((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }

  const requiredDone = documents.filter((d) => d.required && files[d.key]).length;
  const requiredTotal = documents.filter((d) => d.required).length;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p>
          Zorunlu belgeler: <strong>{requiredDone} / {requiredTotal}</strong>{" "}
          yüklendi. Son teslim: {trainingConfig.submissionDeadline}.
        </p>
        <p className="mt-1 text-blue-800">
          Kabul edilen türler: PDF, JPG, PNG (en fazla {MAX_SIZE_MB} MB).
        </p>
      </div>

      {documents.map((doc) => (
        <UploadCard
          key={doc.key}
          title={doc.title}
          description={doc.description}
          required={doc.required}
          accept={ACCEPTED}
          templateHref={doc.templateHref}
          showTemplate={doc.showTemplate}
          uploaded={files[doc.key]}
          error={errors[doc.key]}
          onSelect={(file) => handleSelect(doc.key, file)}
          onRemove={() => remove(doc.key)}
        />
      ))}
    </div>
  );
}
