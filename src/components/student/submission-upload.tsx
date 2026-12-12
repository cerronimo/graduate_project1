"use client";

import { useState } from "react";
import UploadCard, { toUploaded, validateFile, type UploadedFile } from "./upload-card";
import { useStudentLanguage } from "@/app/student/language-context";
import { studentText } from "@/lib/student-translations";

type Props = {
  title: string;
  description: string;
  accept: string;
  maxSizeMb: number;
  deadline: string;
  rules: string[];
};

// Report ve Logbook için: dosya seç, kontrol et, teslim et.
export default function SubmissionUpload({
  title,
  description,
  accept,
  maxSizeMb,
  deadline,
  rules,
}: Props) {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  const [file, setFile] = useState<UploadedFile>();
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<number>();

  function handleSelect(selected: File) {
    const message = validateFile(selected, accept, maxSizeMb, language);
    setError(message);
    if (!message) setFile(toUploaded(selected));
  }

  function submit() {
    if (!file) {
      setError(t("Önce dosya seç."));
      return;
    }
    if (!confirmed) {
      setError(t("Teslim etmek için beyanı onayla."));
      return;
    }
    // TODO: Backend hazır olunca dosya Supabase Storage'a yüklenecek.
    setError("");
    setSubmittedAt(Date.now());
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p>
          {t("Son teslim")}: <strong>{t(deadline)}</strong>
        </p>
        <p className="mt-1 text-blue-800">
          {t("Kabul edilen türler")}: {accept.replaceAll(",", ", ").toUpperCase()} ({t("en fazla")} {maxSizeMb} MB).
        </p>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-3 font-semibold">{t("Teslim kuralları")}</h2>
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <UploadCard
        title={title}
        description={description}
        required
        accept={accept}
        uploaded={file}
        locked={!!submittedAt}
        statusLabel={
          submittedAt ? t("Teslim edildi") : file ? t("Teslim edilmedi") : t("Yüklenmedi")
        }
        error={error}
        onSelect={handleSelect}
        onRemove={() => setFile(undefined)}
      />

      {submittedAt ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-5 text-sm text-green-800">
          <p className="font-semibold">{t("Teslim alındı")} · {new Date(submittedAt).toLocaleString(language === "tr" ? "tr-TR" : "en-GB")}</p>
          <p className="mt-1">
            {t('Dosyan komisyon değerlendirmesine gönderildi. Sonucu "Değerlendirme / Not" sayfasından takip edebilirsin.')}
          </p>
        </div>
      ) : (
        file && (
          <div className="rounded-lg border border-gray-200 bg-white p-5">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                {t("Bu dosyanın kendi çalışmam olduğunu ve teslimden sonra değiştirilemeyeceğini biliyorum.")}
              </span>
            </label>
            <button
              type="button"
              onClick={submit}
              className="mt-4 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
            >
              {t("Teslim Et")}
            </button>
          </div>
        )
      )}
    </div>
  );
}
