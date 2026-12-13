"use client";

import { useEffect } from "react";
import { card, EmptyState, primary } from "@/components/advisor/ui";
import { useCoordinatorLanguage } from "./language-context";

export default function CoordinatorError({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useCoordinatorLanguage();
  useEffect(() => { console.error(error); }, [error]);

  return (
    <div className={card}>
      <EmptyState icon="xcircle" title={t("Başvurular yüklenemedi", "Could not load applications")} error action={<button type="button" onClick={() => retry()} className={primary}>{t("Tekrar dene", "Try again")}</button>}>
        {t("Size atanan başvurular yüklenemedi. Lütfen tekrar deneyin.", "Your assigned applications could not be loaded. Please try again.")}
      </EmptyState>
    </div>
  );
}
