"use server";

import { refresh } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/roles";
import { DOCUMENT_BUCKET, isChecklistKey } from "@/lib/documents/checklist";
import { isUuid, revalidateWorkflow } from "@/lib/review/decide";
import { databaseError, type ActionResult } from "@/lib/review/errors";
import { createClient } from "@/lib/supabase/server";

async function signedInStudent() {
  const profile = await getCurrentProfile();
  return profile?.role === "student" ? profile : null;
}

/**
 * Links a file the browser has uploaded to the bucket to one checklist item.
 * attach_application_document checks ownership, application status, the path
 * and that the object exists. A replaced file is then removed from storage.
 */
export async function attachStudentDocument(applicationId: string, item: string, storagePath: string, fileName: string): Promise<ActionResult> {
  if (!(await signedInStudent())) return { ok: false, code: "not_signed_in" };
  if (!isUuid(applicationId) || !isChecklistKey(item) || typeof storagePath !== "string" || typeof fileName !== "string") return { ok: false, code: "failed" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("attach_application_document", {
      p_application_id: applicationId,
      p_checklist_item: item,
      p_storage_path: storagePath,
      p_file_name: fileName.slice(0, 200),
    })
    .maybeSingle<{ document_id: string; replaced_path: string | null }>();
  if (error) return databaseError(error);

  // The row no longer points at the old file, so the delete policy allows it.
  // A failure here only leaves an unused file behind.
  if (data?.replaced_path) await supabase.storage.from(DOCUMENT_BUCKET).remove([data.replaced_path]);

  revalidateWorkflow(applicationId);
  refresh();
  return { ok: true };
}

/**
 * Submits the draft for advisor review. submit_internship_application refuses
 * if any applicable required document is missing and returns the missing items.
 */
export async function submitStudentApplication(applicationId: string): Promise<ActionResult> {
  if (!(await signedInStudent())) return { ok: false, code: "not_signed_in" };
  if (!isUuid(applicationId)) return { ok: false, code: "failed" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_internship_application", { p_application_id: applicationId });
  revalidateWorkflow(applicationId);
  refresh();
  return error ? databaseError(error) : { ok: true };
}
