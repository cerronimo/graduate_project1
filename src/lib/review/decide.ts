import "server-only";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { databaseError, type ActionResult } from "./errors";

export type Decision = "approve" | "reject";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: unknown): value is string => typeof value === "string" && uuid.test(value);

/** Pages that show an application's stage, documents or history. */
export function revalidateWorkflow(applicationId: string) {
  revalidatePath("/advisor");
  revalidatePath(`/advisor/applications/${applicationId}`);
  revalidatePath("/coordinator");
  revalidatePath(`/coordinator/applications/${applicationId}`);
  revalidatePath("/student/documents");
}

/**
 * Records the advisor's or coordinator's decision through review_application.
 * The database checks role, assignment, stage, reason and documents again; this
 * only finds the approval row for the stage and gives early, clear errors.
 */
export async function decideStage(stage: "advisor" | "coordinator", applicationId: unknown, decision: unknown, reason: unknown): Promise<ActionResult> {
  if (!isUuid(applicationId) || (decision !== "approve" && decision !== "reject")) return { ok: false, code: "failed" };
  const comment = typeof reason === "string" ? reason.trim().slice(0, 1000) : "";
  if (decision === "reject" && !comment) return { ok: false, code: "reason_required" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, code: "not_signed_in" };

  // The pending approval row for this stage; there is at most one per stage.
  const { data: approval, error } = await supabase
    .from("application_approvals")
    .select("id")
    .eq("application_id", applicationId)
    .eq("approval_stage", stage)
    .eq("status", "pending")
    .maybeSingle();
  if (error) return { ok: false, code: "failed" };
  if (!approval) {
    revalidateWorkflow(applicationId);
    return { ok: false, code: "wrong_stage" };
  }

  const { error: rpcError } = await supabase.rpc("review_application", {
    p_approval_id: approval.id,
    p_decision: decision === "approve" ? "approved" : "rejected",
    p_comment: comment || null,
  });
  revalidateWorkflow(applicationId);
  return rpcError ? databaseError(rpcError) : { ok: true };
}
