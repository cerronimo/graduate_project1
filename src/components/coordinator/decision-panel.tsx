"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { control, field, Icon, muted, outline, Panel, primary } from "@/components/advisor/ui";
import { advisorDialogCommon as common } from "@/lib/advisor/dialog-text";

type Decision = { type: "approve" } | { type: "reject"; reason: string };

/** Saves the decision, or throws if it could not be saved. */
export type SaveDecision = (decision: Decision) => Promise<void>;

const danger = `${control} bg-[#a42937] text-white not-disabled:hover:bg-[#87202c]`;

// Both buttons stay disabled until the page passes saveDecision. That needs a
// database status that shows the advisor has approved the application.
export default function DecisionPanel({ status, saveDecision }: { status: string; saveDecision?: SaveDecision }) {
  const { t } = useCoordinatorLanguage();
  const [open, setOpen] = useState<Decision["type"] | null>(null);
  const decided = ["approved", "rejected", "completed"].includes(status);

  return (
    <Panel title={t("Koordinatör Kararı", "Coordinator Decision")} icon="grid">
      <p id="decision-note" className={`text-sm ${muted}`}>
        {decided
          ? t("STAMS bu durumu hangi rolün kaydettiğini göstermiyor, bu yüzden burada karar verilemez.", "STAMS does not show which role recorded this status, so no decision can be made here.")
          : saveDecision
            ? t("Öğrencinin Belgeler aşamasına geçmesi için staj yerini onaylayın veya öğrencinin görebileceği bir gerekçeyle reddedin.", "Approve the placement to let the student proceed to Documents, or reject it with a reason the student can see.")
            : t("Koordinatör kararları henüz etkin değil. STAMS'ta bu başvuru için danışman onayı kaydı yok.", "Coordinator decisions are not enabled yet. STAMS has no record of an advisor approval for this application.")}
      </p>
      {!decided && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={!saveDecision} aria-describedby="decision-note" onClick={() => setOpen("approve")} className={primary}>{t("Onayla ve Belgeler aşamasına geçir", "Approve and move to Documents")}<Icon name="arrow" size={16} /></button>
          <button type="button" disabled={!saveDecision} aria-describedby="decision-note" onClick={() => setOpen("reject")} className={outline}>{t("Başvuruyu reddet", "Reject application")}</button>
        </div>
      )}
      {open && saveDecision && <DecisionDialog type={open} close={() => setOpen(null)} saveDecision={saveDecision} />}
    </Panel>
  );
}

function DecisionDialog({ type, close, saveDecision }: { type: Decision["type"]; close: () => void; saveDecision: SaveDecision }) {
  const { t } = useCoordinatorLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [missingReason, setMissingReason] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const rejecting = type === "reject";

  // A layout effect closes the dialog before React removes it, so the browser
  // can return focus to the button that opened it.
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    if (rejecting && !reason.trim()) {
      setMissingReason(true);
      return;
    }
    setSaving(true);
    setFailed(false);
    try {
      await saveDecision(rejecting ? { type: "reject", reason: reason.trim() } : { type: "approve" });
      close();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  }

  const button = rejecting ? t("Başvuruyu reddet", "Reject application") : t("Onayla ve Belgeler aşamasına geçir", "Approve and move to Documents");

  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!saving) close(); }} aria-labelledby="dialog-title" aria-describedby="dialog-description" className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[530px] overflow-auto rounded-2xl border border-[#e3e6ed] bg-white p-5 text-[#202b52] shadow-2xl backdrop:bg-[#101936]/55 sm:p-6">
      <h2 id="dialog-title" className="mb-2 text-xl font-bold tracking-tight">
        {rejecting ? t("Başvuru reddedilsin mi?", "Reject application?") : t("Onaylanıp Belgeler aşamasına geçirilsin mi?", "Approve and move to Documents?")}
      </h2>
      <form onSubmit={submit} noValidate aria-busy={saving}>
        <p id="dialog-description" className={`text-sm leading-6 ${muted}`}>
          {rejecting
            ? t("Bu başvuru Koordinatör Tarafından Reddedildi olarak işaretlenecek. Yazdığınız gerekçe öğrenciye gösterilecek ve karar geçmişine kaydedilecek.", "This application will be marked Rejected by Coordinator. The reason you enter will be visible to the student and recorded in the decision history.")
            : t("Bu başvuru Belgeler Bekleniyor aşamasına geçecek. Öğrenci gerekli dosyaları yüklemek için Belgeler aşamasına geçebilir. Doğrulama ayrıca yapılır.", "This application will move to Awaiting Documents. The student can proceed to the Documents stage to upload the required files. Verification is handled separately.")}
        </p>
        {rejecting && (
          <div className="mt-4">
            <label htmlFor="decision-reason" className="mb-1.5 block text-sm font-semibold">{t(...common.reasonLabel)}</label>
            <textarea id="decision-reason" autoFocus required maxLength={500} value={reason} disabled={saving} placeholder={t(...common.reasonPlaceholder)} aria-invalid={missingReason} aria-describedby={missingReason ? "reason-error" : undefined} onChange={(event) => { setReason(event.target.value); setMissingReason(false); }} className={`${field} min-h-28 w-full resize-y px-3 py-2`} />
            {missingReason && <p id="reason-error" role="alert" className="mt-1 text-sm text-[#942c39]">{t(...common.reasonRequired)}</p>}
          </div>
        )}
        {failed && <p role="alert" className="mt-3 rounded-lg bg-[#fbeaec] px-3 py-2 text-sm text-[#942c39]">{t(...common.saveFailed)}</p>}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" disabled={saving} onClick={close} className={outline}>{t(...common.cancel)}</button>
          <button type="submit" disabled={saving} className={rejecting ? danger : primary}>{saving ? t(...common.saving) : button}</button>
        </div>
      </form>
    </dialog>
  );
}
