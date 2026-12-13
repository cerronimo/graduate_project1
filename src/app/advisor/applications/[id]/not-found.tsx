"use client";

import Link from "next/link";
import { useAdvisorLanguage } from "@/app/advisor/language-context";
import { card, EmptyState, outline } from "@/components/advisor/ui";

export default function ApplicationNotFound() {
  const { t } = useAdvisorLanguage();
  return (
    <div className={card}>
      <EmptyState icon="folder" title={t("Başvuru bulunamadı", "Application not found")} action={<Link href="/advisor" className={outline}>{t("Başvurulara Dön", "Back to Applications")}</Link>}>
        {t("Bu başvuru size atanan kayıtlar arasında değil.", "This application is not among your assigned records.")}
      </EmptyState>
    </div>
  );
}
