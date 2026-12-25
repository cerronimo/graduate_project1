"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { control, field, muted, outline, primary } from "@/components/advisor/ui";
import { advisorDialogCommon as common } from "@/lib/advisor/dialog-text";
import { errorMessage, type ActionResult } from "@/lib/review/errors";

const danger = `${control} bg-[#a42937] text-white not-disabled:hover:bg-[#87202c]`;

export type DialogText = { title: string; description: string; confirm: string; reasonLabel?: string };

/**
 * Confirmation dialog for a decision. With requireReason it asks for a
 * non-blank reason before calling onConfirm. Errors from the server are shown
 * in the dialog; missing document keys are listed by name.
 */
export default function ReasonDialog({ language, text, requireReason, destructive, onConfirm, close, describeMissing }: {
  language: "tr" | "en";
  text: DialogText;
  requireReason: boolean;
  destructive?: boolean;
  onConfirm: (reason: string) => Promise<ActionResult>;
  close: () => void;
  describeMissing?: (keys: string[]) => string[];
}) {
  const t = (tr: string, en: string) => (language === "tr" ? tr : en);
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [missingReason, setMissingReason] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<Extract<ActionResult, { ok: false }> | null>(null);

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
    if (requireReason && !reason.trim()) {
      setMissingReason(true);
      return;
    }
    setSaving(true);
    setFailure(null);
    try {
      const result = await onConfirm(reason.trim());
      if (result.ok) {
        close();
        return;
      }
      if (result.code === "reason_required") setMissingReason(true);
      setFailure(result);
    } catch {
      setFailure({ ok: false, code: "failed" });
    }
    setSaving(false);
  }

  const missingNames = failure?.missing?.length ? (describeMissing?.(failure.missing) ?? failure.missing) : [];

  return (
    <dialog ref={dialog} onCancel={(event) => { event.preventDefault(); if (!saving) close(); }} aria-labelledby="dialog-title" aria-describedby="dialog-description" className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[530px] overflow-auto rounded-2xl border border-[#e3e6ed] bg-white p-5 text-[#202b52] shadow-2xl backdrop:bg-[#101936]/55 sm:p-6">
      <h2 id="dialog-title" className="mb-2 text-xl font-bold tracking-tight">{text.title}</h2>
      <form onSubmit={submit} noValidate aria-busy={saving}>
        <p id="dialog-description" className={`text-sm leading-6 ${muted}`}>{text.description}</p>
        {requireReason && (
          <div className="mt-4">
            <label htmlFor="decision-reason" className="mb-1.5 block text-sm font-semibold">{text.reasonLabel ?? t(...common.reasonLabel)}</label>
            <textarea id="decision-reason" autoFocus required maxLength={1000} value={reason} disabled={saving} placeholder={t(...common.reasonPlaceholder)} aria-invalid={missingReason} aria-describedby={missingReason ? "reason-error" : undefined} onChange={(event) => { setReason(event.target.value); setMissingReason(false); }} className={`${field} min-h-28 w-full resize-y px-3 py-2`} />
            {missingReason && <p id="reason-error" role="alert" className="mt-1 text-sm text-[#942c39]">{t(...common.reasonRequired)}</p>}
          </div>
        )}
        {failure && failure.code !== "reason_required" && (
          <div role="alert" className="mt-3 rounded-lg bg-[#fbeaec] px-3 py-2 text-sm text-[#942c39]">
            <p>{errorMessage(failure.code, language)}</p>
            {missingNames.length > 0 && <ul className="mt-1 list-disc pl-5">{missingNames.map((name) => <li key={name}>{name}</li>)}</ul>}
          </div>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" disabled={saving} onClick={close} className={outline}>{t(...common.cancel)}</button>
          <button type="submit" disabled={saving} className={destructive ? danger : primary}>{saving ? t(...common.saving) : text.confirm}</button>
        </div>
      </form>
    </dialog>
  );
}
