// Result type for the workflow server actions, and the messages each portal shows.

export type ErrorCode =
  | "not_signed_in"
  | "reason_required"
  | "already_reviewed"
  | "not_assigned"
  | "wrong_stage"
  | "missing_documents"
  | "unverified_documents"
  | "verified_locked"
  | "file_missing"
  | "invalid_file"
  | "migration_missing"
  | "failed";

export type ActionResult = { ok: true } | { ok: false; code: ErrorCode; missing?: string[] };

type DatabaseError = { message?: string; details?: string | null; hint?: string | null; code?: string };

/** Maps an error raised by the workflow database functions to a code the UI can translate. */
export function databaseError(error: DatabaseError): ActionResult {
  const message = error.message ?? "";
  const missing = error.details ? error.details.split(",").filter(Boolean) : undefined;
  if (error.hint === "missing_documents") return { ok: false, code: "missing_documents", missing };
  if (error.hint === "unverified_documents") return { ok: false, code: "unverified_documents", missing };
  // PGRST202: the function or its signature does not exist yet in the database.
  if (error.code === "PGRST202" || error.code === "42883") return { ok: false, code: "migration_missing" };
  if (/rejection reason is required/i.test(message)) return { ok: false, code: "reason_required" };
  if (/already reviewed|document already reviewed/i.test(message)) return { ok: false, code: "already_reviewed" };
  if (/not assigned|role required|unauthorized|authentication required/i.test(message)) return { ok: false, code: "not_assigned" };
  if (/not pending|not awaiting|advisor approval required|only draft|no longer be changed/i.test(message)) return { ok: false, code: "wrong_stage" };
  if (/verified documents cannot be replaced/i.test(message)) return { ok: false, code: "verified_locked" };
  if (/uploaded file not found|no uploaded file/i.test(message)) return { ok: false, code: "file_missing" };
  return { ok: false, code: "failed" };
}

type Text = [tr: string, en: string];

const messages: Record<ErrorCode, Text> = {
  not_signed_in: ["Oturumunuz sona erdi. Lütfen tekrar giriş yapın.", "Your session has ended. Please sign in again."],
  reason_required: ["Devam etmeden önce bir gerekçe yazın.", "Enter a non-blank reason before continuing."],
  already_reviewed: ["Bu karar zaten kaydedilmiş. Sayfa güncellendi.", "This decision has already been recorded. The page has been updated."],
  not_assigned: ["Bu başvuru için karar verme yetkiniz yok.", "You are not assigned to decide on this application."],
  wrong_stage: ["Başvuru artık bu aşamada değil. Sayfa güncellendi.", "The application is no longer at this stage. The page has been updated."],
  missing_documents: ["Gönderilmeden önce şu zorunlu belgeler yüklenmeli:", "Upload these required documents before submitting:"],
  unverified_documents: ["Son onaydan önce şu zorunlu belgeler doğrulanmalı:", "Verify these required documents before final approval:"],
  verified_locked: ["Doğrulanmış bir belge değiştirilemez.", "A verified document cannot be replaced."],
  file_missing: ["Dosya depolamada bulunamadı. Lütfen yeniden yükleyin.", "The file was not found in storage. Please upload it again."],
  invalid_file: ["Dosya kabul edilmedi. PDF, JPG veya PNG, en fazla 5 MB.", "The file was not accepted. Use PDF, JPG or PNG, up to 5 MB."],
  migration_missing: ["Veritabanı güncellemesi henüz uygulanmadı. STAMS yöneticisiyle iletişime geçin.", "The database update has not been applied yet. Contact the STAMS administrator."],
  failed: ["Değişiklikleriniz kaydedilemedi. Lütfen tekrar deneyin.", "Your changes could not be saved. Please try again."],
};

export const errorMessage = (code: ErrorCode, language: "tr" | "en") => messages[code][language === "tr" ? 0 : 1];
