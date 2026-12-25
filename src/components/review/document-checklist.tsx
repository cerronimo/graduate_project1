"use client";

import { useState } from "react";
import { Badge, Icon, muted, outline, Panel } from "@/components/advisor/ui";
import { formatTimestamp } from "@/lib/advisor/format";
import type { StatusTone } from "@/lib/advisor/status";
import type { ChecklistEntry, ItemState } from "@/lib/documents/checklist";
import type { ActionResult } from "@/lib/review/errors";
import ReasonDialog from "./reason-dialog";

type Text = [tr: string, en: string];

const states: Record<ItemState, { label: Text; tone: StatusTone }> = {
  missing: { label: ["Eksik", "Missing"], tone: "gray" },
  uploaded: { label: ["Yüklendi", "Uploaded"], tone: "amber" },
  verified: { label: ["Doğrulandı", "Verified"], tone: "green" },
  rejected: { label: ["Düzeltme istendi", "Correction requested"], tone: "rose" },
};

export type VerifyDocument = (documentId: string, decision: "verify" | "reject", reason?: string) => Promise<ActionResult>;

/**
 * The application's document checklist for staff. Each required item is
 * tracked on its own. With verify, the coordinator can verify or reject
 * uploaded files; without it the list is read-only.
 */
export default function DocumentChecklist({ language, entries, ready, verify, verifyNote }: {
  language: "tr" | "en";
  entries: ChecklistEntry[];
  ready: boolean;
  verify?: VerifyDocument;
  verifyNote?: string;
}) {
  const t = (tr: string, en: string) => (language === "tr" ? tr : en);
  const pick = (text: Text) => text[language === "tr" ? 0 : 1];
  const [open, setOpen] = useState<{ entry: ChecklistEntry; decision: "verify" | "reject" } | null>(null);

  const required = entries.filter(({ item }) => item.required);
  const verified = required.filter(({ state }) => state === "verified").length;
  const uploaded = required.filter(({ state }) => state === "uploaded" || state === "verified").length;

  return (
    <Panel title={t("Belgeler", "Documents")} icon="file">
      {!ready ? (
        <p className={`text-sm ${muted}`}>{t("Belge depolama henüz bu veritabanında etkin değil. STAMS yöneticisiyle iletişime geçin.", "Document storage is not enabled in this database yet. Contact the STAMS administrator.")}</p>
      ) : (
        <>
          <p className={`mb-3 text-sm ${muted}`}>
            {t(`Zorunlu belgeler: ${uploaded}/${required.length} yüklendi, ${verified}/${required.length} doğrulandı.`, `Required documents: ${uploaded}/${required.length} uploaded, ${verified}/${required.length} verified.`)}
            {verifyNote && <span className="mt-1 block">{verifyNote}</span>}
          </p>
          <ul className="grid gap-3">
            {entries.map((entry) => {
              const { item, document, state } = entry;
              const info = states[state];
              return (
                <li key={item.key} className="rounded-xl border border-[#e3e6ed] bg-[#fafbfe] p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h3 className="text-sm font-bold">
                      {pick(item.title)}
                      <span className={`ml-1.5 font-normal ${muted}`}>{item.required ? t("(zorunlu)", "(required)") : t("(isteğe bağlı)", "(optional)")}</span>
                    </h3>
                    <Badge tone={info.tone}>{pick(info.label)}</Badge>
                  </div>
                  {document && (
                    <p className={`mt-2 text-sm wrap-anywhere ${muted}`}>
                      {document.file_name} · {t("yüklendi", "uploaded")} <time dateTime={document.updated_at}>{formatTimestamp(document.updated_at, language)}</time>
                      {document.verified_at && state === "verified" && <> · {t("doğrulandı", "verified")} <time dateTime={document.verified_at}>{formatTimestamp(document.verified_at, language)}</time></>}
                    </p>
                  )}
                  {state === "rejected" && document?.rejection_reason && (
                    <p className="mt-2 rounded-lg bg-[#fbeaec] px-3 py-2 text-sm text-[#942c39]">{t("Gerekçe", "Reason")}: {document.rejection_reason}</p>
                  )}
                  {document && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <a href={`/files/${document.id}`} target="_blank" rel="noopener noreferrer" className={outline}>
                        <Icon name="eye" size={16} />{t("Dosyayı aç", "Open file")}<span className="sr-only">: {pick(item.title)}</span>
                      </a>
                      {verify && state === "uploaded" && (
                        <>
                          <button type="button" onClick={() => setOpen({ entry, decision: "verify" })} className={outline}><Icon name="check" size={16} />{t("Doğrula", "Verify")}<span className="sr-only">: {pick(item.title)}</span></button>
                          <button type="button" onClick={() => setOpen({ entry, decision: "reject" })} className={outline}>{t("Düzeltme iste", "Request correction")}<span className="sr-only">: {pick(item.title)}</span></button>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {open && verify && open.entry.document && (
        <ReasonDialog
          language={language}
          requireReason={open.decision === "reject"}
          destructive={open.decision === "reject"}
          text={open.decision === "verify"
            ? { title: t("Belge doğrulansın mı?", "Verify document?"), description: t(`${pick(open.entry.item.title)} doğrulandı olarak işaretlenecek. Dosyayı açıp kontrol ettiğinizden emin olun. Bu işlem başvuruyu onaylamaz.`, `${pick(open.entry.item.title)} will be marked verified. Make sure you have opened and checked the file. This does not approve the application.`), confirm: t("Doğrula", "Verify") }
            : { title: t("Belge düzeltmesi istensin mi?", "Request document correction?"), description: t(`Öğrenci ${pick(open.entry.item.title)} için yeni bir dosya yüklemeli. Gerekçeniz öğrenciye gösterilecek.`, `The student must upload a new file for ${pick(open.entry.item.title)}. Your reason will be shown to the student.`), confirm: t("Düzeltme iste", "Request correction"), reasonLabel: t("Öğrenciye gösterilecek gerekçe (zorunlu)", "Student-visible reason (required)") }}
          onConfirm={(reason) => verify(open.entry.document!.id, open.decision, reason)}
          close={() => setOpen(null)}
        />
      )}
    </Panel>
  );
}
