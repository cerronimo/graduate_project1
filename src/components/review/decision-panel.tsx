"use client";

import { useState } from "react";
import { Icon, muted, outline, Panel, primary } from "@/components/advisor/ui";
import type { ActionResult } from "@/lib/review/errors";
import ReasonDialog, { type DialogText } from "./reason-dialog";

type Decision = "approve" | "reject";

/**
 * Approve / reject buttons for one review stage. Rejection always asks for a
 * reason. approveBlocked keeps approval disabled (for example until every
 * required document is verified) while rejection stays available.
 */
export default function DecisionPanel({ language, title, note, active, approveLabel, approveBlocked, approveDialog, rejectDialog, decide, describeMissing }: {
  language: "tr" | "en";
  title: string;
  note: string;
  active: boolean;
  approveLabel: string;
  approveBlocked?: boolean;
  approveDialog: DialogText;
  rejectDialog: DialogText;
  decide: (decision: Decision, reason: string) => Promise<ActionResult>;
  describeMissing?: (keys: string[]) => string[];
}) {
  const t = (tr: string, en: string) => (language === "tr" ? tr : en);
  const [open, setOpen] = useState<Decision | null>(null);

  return (
    <Panel title={title} icon="grid">
      <p id="decision-note" className={`text-sm ${muted}`}>{note}</p>
      {active && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={approveBlocked} aria-describedby="decision-note" onClick={() => setOpen("approve")} className={primary}>{approveLabel}<Icon name="arrow" size={16} /></button>
          <button type="button" aria-describedby="decision-note" onClick={() => setOpen("reject")} className={outline}>{t("Başvuruyu reddet", "Reject application")}</button>
        </div>
      )}
      {open && (
        <ReasonDialog
          language={language}
          text={open === "approve" ? approveDialog : rejectDialog}
          requireReason={open === "reject"}
          destructive={open === "reject"}
          onConfirm={(reason) => decide(open, reason)}
          close={() => setOpen(null)}
          describeMissing={describeMissing}
        />
      )}
    </Panel>
  );
}
