import type { StatusTone } from "@/lib/advisor/status";

// Who reviews an application next, derived from application_approvals and the
// application status. "pending" alone does not say which stage it is in.

export const approvalColumns = "id,application_id,approval_stage,status,comment,reviewed_at,created_at";

export type ApprovalRow = {
  id: string;
  application_id: string;
  approval_stage: "advisor" | "coordinator";
  status: "pending" | "approved" | "rejected";
  comment: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type ReviewStage =
  | "advisor"
  | "coordinator"
  | "approved"
  | "rejected_advisor"
  | "rejected_coordinator"
  | "rejected"
  | "completed"
  | "draft"
  | "unknown";

export function reviewStage(status: string, approvals: ApprovalRow[]): ReviewStage {
  const advisor = approvals.find((row) => row.approval_stage === "advisor");
  const coordinator = approvals.find((row) => row.approval_stage === "coordinator");
  switch (status) {
    case "draft":
      return "draft";
    case "approved":
      return "approved";
    case "completed":
      return "completed";
    case "rejected":
      if (coordinator?.status === "rejected") return "rejected_coordinator";
      if (advisor?.status === "rejected") return "rejected_advisor";
      return "rejected";
    case "pending":
      if (coordinator?.status === "pending" && advisor?.status === "approved") return "coordinator";
      if (advisor?.status === "pending") return "advisor";
      return "unknown";
    default:
      return "unknown";
  }
}

type Text = [tr: string, en: string];

const stageInfo: Record<ReviewStage, { label: Text; tone: StatusTone }> = {
  advisor: { label: ["Danışman İncelemesi Bekleniyor", "Awaiting Advisor Review"], tone: "amber" },
  coordinator: { label: ["Koordinatör İncelemesi Bekleniyor", "Awaiting Coordinator Review"], tone: "blue" },
  approved: { label: ["Onaylandı", "Approved"], tone: "green" },
  rejected_advisor: { label: ["Danışman Tarafından Reddedildi", "Rejected by Advisor"], tone: "rose" },
  rejected_coordinator: { label: ["Koordinatör Tarafından Reddedildi", "Rejected by Coordinator"], tone: "rose" },
  rejected: { label: ["Reddedildi", "Rejected"], tone: "rose" },
  completed: { label: ["Tamamlandı", "Completed"], tone: "blue" },
  draft: { label: ["Taslak", "Draft"], tone: "gray" },
  unknown: { label: ["İnceleme kaydı yok", "No review record"], tone: "gray" },
};

export const reviewStageInfo = (stage: ReviewStage) => stageInfo[stage];
