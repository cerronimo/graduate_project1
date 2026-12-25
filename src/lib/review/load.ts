import "server-only";
import type { createClient } from "@/lib/supabase/server";
import { checklistContext, checklistItems, checklistStatus, documentColumns, type DocumentRow } from "@/lib/documents/checklist";
import { approvalColumns, type ApprovalRow } from "./stage";

type Client = Awaited<ReturnType<typeof createClient>>;

/** Approvals and checklist documents for the given applications. Access policies decide what the user may read. */
export async function loadReviewRecords(supabase: Client, ids: string[]) {
  if (!ids.length) return { approvalsFor: () => [] as ApprovalRow[], documentsFor: () => [] as DocumentRow[], documentsReady: true };

  const [approvals, documents] = await Promise.all([
    supabase.from("application_approvals").select(approvalColumns).in("application_id", ids).order("created_at").overrideTypes<ApprovalRow[], { merge: false }>(),
    supabase.from("documents").select(documentColumns).in("application_id", ids).not("checklist_item", "is", null).overrideTypes<DocumentRow[], { merge: false }>(),
  ]);
  if (approvals.error) throw new Error(`Could not load approvals: ${approvals.error.message}`);
  // 42703: the document migration has not been applied yet, so there is no checklist_item column.
  const documentsReady = documents.error?.code !== "42703";
  if (documents.error && documentsReady) throw new Error(`Could not load documents: ${documents.error.message}`);

  const approvalRows = approvals.data;
  const documentRows = documents.data ?? [];
  return {
    approvalsFor: (id: string) => approvalRows.filter((row) => row.application_id === id),
    documentsFor: (id: string) => documentRows.filter((row) => row.application_id === id),
    documentsReady,
  };
}

export type DocumentSummary = { required: number; uploaded: number; verified: number };

/** Counts for the list views: required items, how many have a file, how many are verified. */
export function documentSummary(
  application: { department: string | null; isTurkishCitizen: string | null; workingDays: string | null },
  documents: DocumentRow[],
): DocumentSummary {
  const entries = checklistStatus(checklistItems(checklistContext(application)), documents).filter(({ item }) => item.required);
  return {
    required: entries.length,
    uploaded: entries.filter(({ state }) => state === "uploaded" || state === "verified").length,
    verified: entries.filter(({ state }) => state === "verified").length,
  };
}
