"use client";

import { card, EmptyState } from "@/components/advisor/ui";
import { useAdvisorLanguage } from "./language-context";

export default function Loading() {
  const { t } = useAdvisorLanguage();
  return <div role="status" className={card}><EmptyState icon="clock" title={t("Yükleniyor", "Loading")}>{t("Size atanan başvurular getiriliyor.", "Getting your assigned applications.")}</EmptyState></div>;
}
