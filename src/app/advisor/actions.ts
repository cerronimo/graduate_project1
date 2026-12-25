"use server";

import { refresh } from "next/cache";
import { getAdvisor } from "@/lib/advisor/applications";
import type { ActionResult } from "@/lib/review/errors";
import { decideStage } from "@/lib/review/decide";

/** Approves the application and forwards it to the coordinator, or rejects it with a reason. */
export async function saveAdvisorDecision(applicationId: string, decision: "approve" | "reject", reason?: string): Promise<ActionResult> {
  if (!(await getAdvisor())) return { ok: false, code: "not_assigned" };
  const result = await decideStage("advisor", applicationId, decision, reason);
  refresh();
  return result;
}
