"use client";

import { useStudentLanguage, type StudentLanguage } from "@/app/student/language-context";
import { studentText } from "@/lib/student-translations";

export type UploadedFile = { name: string; sizeKb: number; date: string };

// Dosyayı kontrol eder; sorun varsa hata mesajı, yoksa boş string döner.
export function validateFile(file: File, accept: string, maxSizeMb: number, language: StudentLanguage = "tr"): string {
  const allowed = accept.split(",").map((ext) => ext.trim().toLowerCase());
  const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
  if (!allowed.includes(ext)) {
    return language === "tr" ? `Bu dosya türü kabul edilmiyor. İzin verilenler: ${allowed.join(", ")}` : `This file type is not accepted. Allowed types: ${allowed.join(", ")}`;
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return language === "tr" ? `Dosya ${maxSizeMb} MB'tan büyük olamaz.` : `File must not exceed ${maxSizeMb} MB.`;
  }
  return "";
}

export function toUploaded(file: File): UploadedFile {
  return {
    name: file.name,
    sizeKb: Math.round(file.size / 1024),
    date: new Date().toISOString(),
  };
}

type Props = {
  title: string;
  description: string;
  required?: boolean;
  accept: string;
  templateHref?: string | null;
  showTemplate?: boolean;
  uploaded?: UploadedFile;
  statusLabel?: string;
  error?: string;
  locked?: boolean;
  onSelect: (file: File) => void;
  onRemove: () => void;
};

export default function UploadCard({
  title,
  description,
  required,
  accept,
  templateHref,
  showTemplate,
  uploaded,
  statusLabel,
  error,
  locked,
  onSelect,
  onRemove,
}: Props) {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-xl">
          <p className="font-semibold">
            {title}
            {required && <span className="text-red-600"> *</span>}
          </p>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            locked
              ? "bg-green-100 text-green-800"
              : uploaded
              ? "bg-yellow-100 text-yellow-800"
              : "bg-gray-200 text-gray-600"
          }`}
        >
          {statusLabel ?? t(uploaded ? "Doğrulama bekliyor" : "Yüklenmedi")}
        </span>
      </div>

      {showTemplate && (
        <p className="mt-3 text-sm">
          {templateHref ? (
            <a
              href={templateHref}
              download
              className="font-medium text-blue-600 hover:underline"
            >
              {t("Boş formu indir")}
            </a>
          ) : (
            <span className="text-gray-500">
              {t("Bu bölüm için form şablonu henüz eklenmedi.")}
            </span>
          )}
        </p>
      )}

      {uploaded && (
        <div className="mt-3 flex items-center justify-between rounded-md bg-gray-50 px-3 py-2 text-sm">
          <span>
            {uploaded.name}{" "}
            <span className="text-gray-500">
              · {uploaded.sizeKb} KB · {new Date(uploaded.date).toLocaleDateString(language === "tr" ? "tr-TR" : "en-GB")}
            </span>
          </span>
          {!locked && (
            <button
              type="button"
              onClick={onRemove}
              className="text-red-600 hover:underline"
            >
              {t("Kaldır")}
            </button>
          )}
        </div>
      )}

      {!locked && (
        <label className="mt-3 inline-block cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          {t(uploaded ? "Dosyayı değiştir" : "Dosya seç")}
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSelect(file);
              e.target.value = "";
            }}
          />
        </label>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
