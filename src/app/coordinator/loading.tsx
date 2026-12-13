"use client";

import { card, EmptyState } from "@/components/advisor/ui";
import { useCoordinatorLanguage } from "./language-context";

export default function Loading() {
  const { t } = useCoordinatorLanguage();
  return <div role="status" className={card}><EmptyState icon="clock" title={t("Yükleniyor", "Loading")}>{t("Size atanan başvurular getiriliyor.", "Getting your assigned applications.")}</EmptyState></div>;
}
