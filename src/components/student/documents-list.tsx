"use client";

import Link from "next/link";
import { useState } from "react";
import { attachStudentDocument, submitStudentApplication } from "@/app/student/documents/actions";
import { useStudentLanguage } from "@/app/student/language-context";
import { validateFile } from "./upload-card";
import { createClient } from "@/lib/supabase/client";
import { mockIssuedDocuments } from "@/lib/mock/student";
import { studentText } from "@/lib/student-translations";
import { trainingConfig } from "@/lib/config/training";
import {
  ACCEPTED_EXTENSIONS,
  DOCUMENT_BUCKET,
  MAX_FILE_MB,
  blockingItems,
  checklistContext,
  checklistItems,
  checklistStatus,
  itemTitles,
  type ChecklistKey,
  type DocumentRow,
  type ItemState,
} from "@/lib/documents/checklist";
import { errorMessage, type ActionResult } from "@/lib/review/errors";
import { reviewStage, reviewStageInfo, type ApprovalRow } from "@/lib/review/stage";

export type StudentApplication = {
  id: string;
  status: string;
  department: string | null;
  isTurkishCitizen: string | null;
  workingDays: string | null;
};

type Text = [tr: string, en: string];

const stateStyles: Record<ItemState, { label: Text; className: string }> = {
  missing: { label: ["Yüklenmedi", "Not uploaded"], className: "bg-gray-200 text-gray-600" },
  uploaded: { label: ["Doğrulama bekliyor", "Pending verification"], className: "bg-yellow-100 text-yellow-800" },
  verified: { label: ["Doğrulandı", "Verified"], className: "bg-green-100 text-green-800" },
  rejected: { label: ["Düzeltme gerekli", "Correction needed"], className: "bg-red-100 text-red-800" },
};

// Storage keys must be plain ASCII; the original name is kept in documents.file_name.
const storageName = (name: string) =>
  name.normalize("NFD").replace(/[^\w.-]+/g, "_").replace(/_+/g, "_").slice(-80) || "file";

export default function DocumentsList({ application, documents, approvals, documentsReady }: {
  application: StudentApplication | null;
  documents: DocumentRow[];
  approvals: ApprovalRow[];
  documentsReady: boolean;
}) {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  const pick = (text: Text) => text[language === "tr" ? 0 : 1];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{t("Belgeler")}</h1>
        <p className="text-sm text-gray-500">{t("Staj için gerekli belgeleri buradan yükle.")}</p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">{t("Üniversite tarafından verilen belgeler")}</h2>
        {mockIssuedDocuments.map((doc) => (
          <div key={doc.key} className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-5">
            <div className="max-w-xl">
              <p className="font-semibold">{t(doc.title)}</p>
              <p className="mt-1 text-sm text-gray-500">{t(doc.description)}</p>
            </div>
            {doc.fileHref ? (
              <div className="text-right text-sm">
                <a href={doc.fileHref} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">{t("Görüntüle")}</a>
                {doc.date && <p className="text-xs text-gray-500">{doc.date}</p>}
              </div>
            ) : (
              <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600">{t("Henüz yüklenmedi")}</span>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">{t("Yüklemen gereken belgeler")}</h2>
        {!application ? (
          <div className="rounded-lg border border-gray-200 bg-white p-5 text-sm">
            {pick(["Belge yüklemek için önce başvuru formunu doldurup kaydet.", "Fill in and save the application form before uploading documents."])}{" "}
            <Link href="/student/application" className="font-semibold text-blue-600 underline">{pick(["Başvuru formuna git", "Go to the application form"])}</Link>
          </div>
        ) : !documentsReady ? (
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-5 text-sm text-yellow-900">{errorMessage("migration_missing", language)}</div>
        ) : (
          <Checklist application={application} documents={documents} approvals={approvals} />
        )}
      </section>
    </div>
  );
}

function Checklist({ application, documents, approvals }: { application: StudentApplication; documents: DocumentRow[]; approvals: ApprovalRow[] }) {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  const pick = (text: Text) => text[language === "tr" ? 0 : 1];
  const [busy, setBusy] = useState<ChecklistKey | null>(null);
  const [errors, setErrors] = useState<Partial<Record<ChecklistKey, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ActionResult | null>(null);

  const context = checklistContext(application);
  const entries = checklistStatus(checklistItems(context), documents);
  const blocking = blockingItems(entries, "uploaded");
  const required = entries.filter(({ item }) => item.required);
  const uploadedCount = required.filter(({ state }) => state === "uploaded" || state === "verified").length;
  const editable = application.status === "draft" || application.status === "pending";
  const stage = reviewStage(application.status, approvals);
  const rejection = approvals.find((row) => row.status === "rejected");

  async function upload(key: ChecklistKey, file: File) {
    const message = validateFile(file, ACCEPTED_EXTENSIONS, MAX_FILE_MB, language);
    setErrors((previous) => ({ ...previous, [key]: message }));
    if (message) return;
    setBusy(key);
    setSubmitResult(null);
    const supabase = createClient();
    const path = `${application.id}/${key}/${crypto.randomUUID()}-${storageName(file.name)}`;
    const { error } = await supabase.storage.from(DOCUMENT_BUCKET).upload(path, file, { contentType: file.type || undefined, upsert: false });
    let result: ActionResult = error ? { ok: false, code: "invalid_file" } : { ok: false, code: "failed" };
    if (!error) {
      try {
        result = await attachStudentDocument(application.id, key, path, file.name);
      } catch {
        result = { ok: false, code: "failed" };
      }
      // Not attached: remove the upload so it does not linger.
      if (!result.ok) await supabase.storage.from(DOCUMENT_BUCKET).remove([path]);
    }
    setErrors((previous) => ({ ...previous, [key]: result.ok ? "" : errorMessage(result.code, language) }));
    setBusy(null);
  }

  async function submit() {
    setSubmitting(true);
    setSubmitResult(null);
    try {
      setSubmitResult(await submitStudentApplication(application.id));
    } catch {
      setSubmitResult({ ok: false, code: "failed" });
    }
    setSubmitting(false);
  }

  const serverMissing = submitResult && !submitResult.ok && submitResult.missing?.length ? itemTitles(submitResult.missing, language, context) : [];

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <p className="font-semibold">{pick(["Başvuru durumu", "Application status"])}: {pick(reviewStageInfo(stage).label)}</p>
        {application.status === "draft" && (
          <p className="mt-1">{pick(["Tüm zorunlu belgeleri yükle, sonra aşağıdan başvurunu gönder. İsteğe bağlı belgeler gönderimi engellemez.", "Upload every required document, then submit your application below. Optional documents do not block submission."])}</p>
        )}
        {rejection?.comment && (
          <p className="mt-1 text-red-800">{pick(["Ret gerekçesi", "Rejection reason"])}: {rejection.comment}</p>
        )}
        <p className="mt-1">
          {t("Zorunlu belgeler")}: <strong>{uploadedCount} / {required.length}</strong> {t("yüklendi. Son teslim")}: {t(trainingConfig.submissionDeadline)}.
        </p>
        <p className="mt-1 text-blue-800">{t("Kabul edilen türler")}: PDF, JPG, PNG ({t("en fazla")} {MAX_FILE_MB} MB).</p>
      </div>

      {entries.map(({ item, document, state }) => {
        const style = stateStyles[state];
        const canUpload = editable && state !== "verified";
        return (
          <div key={item.key} className="rounded-lg border border-gray-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-xl">
                <p className="font-semibold">
                  {pick(item.title)}
                  {item.required && <span className="text-red-600"> *</span>}
                </p>
                <p className="mt-1 text-sm text-gray-500">{pick(item.description)}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${style.className}`}>{pick(style.label)}</span>
            </div>

            {item.templateHref !== undefined && (
              <p className="mt-3 text-sm">
                {item.templateHref ? (
                  <a href={item.templateHref} download className="font-medium text-blue-600 hover:underline">{t("Boş formu indir")}</a>
                ) : (
                  <span className="text-gray-500">{t("Bu bölüm için form şablonu henüz eklenmedi.")}</span>
                )}
              </p>
            )}

            {document && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2 text-sm">
                <span className="break-all">
                  {document.file_name}{" "}
                  <span className="text-gray-500">· {new Date(document.updated_at).toLocaleDateString(language === "tr" ? "tr-TR" : "en-GB")}</span>
                </span>
                <a href={`/files/${document.id}`} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">{t("Görüntüle")}</a>
              </div>
            )}

            {state === "rejected" && document?.rejection_reason && (
              <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{pick(["Koordinatör notu", "Coordinator note"])}: {document.rejection_reason}</p>
            )}

            {canUpload && (
              <label className={`mt-3 inline-block rounded-md px-4 py-2 text-sm font-medium text-white ${busy ? "cursor-wait bg-blue-400" : "cursor-pointer bg-blue-600 hover:bg-blue-700"}`}>
                {busy === item.key ? pick(["Yükleniyor...", "Uploading..."]) : document ? t("Dosyayı değiştir") : t("Dosya seç")}
                <input
                  type="file"
                  accept={ACCEPTED_EXTENSIONS}
                  className="sr-only"
                  disabled={busy !== null}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) void upload(item.key, file);
                  }}
                />
              </label>
            )}

            {errors[item.key] && <p role="alert" className="mt-2 text-sm text-red-600">{errors[item.key]}</p>}
          </div>
        );
      })}

      {application.status === "draft" && (
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          {blocking.length > 0 ? (
            <div className="text-sm text-gray-700">
              <p>{errorMessage("missing_documents", language)}</p>
              <ul className="mt-1 list-disc pl-5">{blocking.map(({ item }) => <li key={item.key}>{pick(item.title)}</li>)}</ul>
            </div>
          ) : (
            <p className="text-sm text-gray-700">{pick(["Tüm zorunlu belgeler yüklendi. Başvurunu danışman onayına gönderebilirsin.", "All required documents are uploaded. You can submit your application for advisor approval."])}</p>
          )}
          {submitResult && !submitResult.ok && (
            <div role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
              <p>{errorMessage(submitResult.code, language)}</p>
              {serverMissing.length > 0 && <ul className="mt-1 list-disc pl-5">{serverMissing.map((name) => <li key={name}>{name}</li>)}</ul>}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/student/application" className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium">{pick(["Başvuru formunu düzenle", "Edit application form"])}</Link>
            <button type="button" onClick={submit} disabled={submitting || busy !== null} className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50">
              {submitting ? t("Gönderiliyor...") : t("Başvuruyu Gönder")}
            </button>
          </div>
        </div>
      )}

      {submitResult?.ok && (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-5 text-sm text-green-800">
          {t('Başvurun advisor onayına gönderildi. Durumunu "Başvuru Durumu" sayfasından takip edebilirsin.')}
        </p>
      )}
    </div>
  );
}
