"use server";

import { refresh } from "next/cache";
import { getCoordinator } from "@/lib/coordinator/applications";
import type { ActionResult } from "@/lib/review/errors";
import { databaseError } from "@/lib/review/errors";
import { decideStage, isUuid, revalidateWorkflow } from "@/lib/review/decide";
import { createClient } from "@/lib/supabase/server";

/** Final approval (only when every required document is verified) or rejection with a reason. */
export async function saveCoordinatorDecision(applicationId: string, decision: "approve" | "reject", reason?: string): Promise<ActionResult> {
  if (!(await getCoordinator())) return { ok: false, code: "not_assigned" };
  const result = await decideStage("coordinator", applicationId, decision, reason);
  refresh();
  return result;
}

/** Marks one uploaded document verified, or rejects it with a reason the student sees. */
export async function saveDocumentVerification(applicationId: string, documentId: string, decision: "verify" | "reject", reason?: string): Promise<ActionResult> {
  if (!(await getCoordinator())) return { ok: false, code: "not_assigned" };
  if (!isUuid(applicationId) || !isUuid(documentId) || (decision !== "verify" && decision !== "reject")) return { ok: false, code: "failed" };
  const comment = typeof reason === "string" ? reason.trim().slice(0, 1000) : "";
  if (decision === "reject" && !comment) return { ok: false, code: "reason_required" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("verify_application_document", {
    p_document_id: documentId,
    p_decision: decision === "verify" ? "verified" : "rejected",
    p_reason: comment || null,
  });
  revalidateWorkflow(applicationId);
  refresh();
  return error ? databaseError(error) : { ok: true };
}
