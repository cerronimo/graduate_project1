export type StatusTone = "amber" | "blue" | "green" | "rose" | "gray";

type StatusInfo = { label: [tr: string, en: string]; tone: StatusTone };

// Labels for the status values STAMS uses today. There is no separate value for
// "Awaiting Coordinator Review" yet, so "approved" is not given a stage name
// until the team confirms the workflow values.
const statuses: Record<string, StatusInfo> = {
  pending: { label: ["Danışman İncelemesi Bekleniyor", "Awaiting Advisor Review"], tone: "amber" },
  approved: { label: ["Onaylandı", "Approved"], tone: "green" },
  rejected: { label: ["Reddedildi", "Rejected"], tone: "rose" },
  completed: { label: ["Tamamlandı", "Completed"], tone: "blue" },
};

export function statusInfo(status: string): StatusInfo {
  return statuses[status] ?? { label: [status, status], tone: "gray" };
}
