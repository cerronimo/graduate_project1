"use client";

import Link from "next/link";
import { useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { card, EmptyState, outline } from "@/components/advisor/ui";

export default function ApplicationNotFound() {
  const { t } = useCoordinatorLanguage();
  return (
    <div className={card}>
      <EmptyState icon="folder" title={t("Başvuru bulunamadı", "Application not found")} action={<Link href="/coordinator" className={outline}>{t("Başvurulara Dön", "Back to Applications")}</Link>}>
        {t("Bu başvuru size atanan kayıtlar arasında değil.", "This application is not among your assigned records.")}
      </EmptyState>
    </div>
  );
}
