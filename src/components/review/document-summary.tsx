"use client";

import { Badge } from "@/components/advisor/ui";
import type { DocumentSummary } from "@/lib/review/load";

/** "3/6 verified" style badge for the list views. */
export default function DocumentSummaryBadge({ language, summary }: { language: "tr" | "en"; summary: DocumentSummary | null }) {
  const t = (tr: string, en: string) => (language === "tr" ? tr : en);
  if (!summary) return <Badge tone="gray">{t("Henüz mevcut değil", "Not available yet")}</Badge>;
  const { required, uploaded, verified } = summary;
  if (verified === required) return <Badge tone="green">{t(`${verified}/${required} doğrulandı`, `${verified}/${required} verified`)}</Badge>;
  if (uploaded < required) return <Badge tone="gray">{t(`${required - uploaded} eksik`, `${required - uploaded} missing`)}</Badge>;
  return <Badge tone="amber">{t(`${verified}/${required} doğrulandı`, `${verified}/${required} verified`)}</Badge>;
}
