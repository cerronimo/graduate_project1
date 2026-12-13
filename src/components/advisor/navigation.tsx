"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdvisorLanguage } from "@/app/advisor/language-context";
import { Icon } from "./ui";

export function ApplicationsNavLink() {
  const { t } = useAdvisorLanguage();
  const onList = usePathname() === "/advisor";
  return (
    <Link href="/advisor" aria-current={onList ? "page" : undefined} className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#f3f4fa] px-3.5 text-sm font-semibold text-[#222e65] hover:bg-white">
      <Icon name="grid" size={16} />{t("Başvurular", "Applications")}
    </Link>
  );
}

export function Breadcrumb() {
  const { t } = useAdvisorLanguage();
  const onList = usePathname() === "/advisor";
  const applications = t("Başvurular", "Applications");
  const separator = <span className="text-[#667083]" aria-hidden="true">/</span>;
  return (
    <nav aria-label={t("Sayfa yolu", "Breadcrumb")} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
      <span className="size-2 rounded-full bg-[#28366c]" aria-hidden="true" />
      <span className="font-medium">STAMS</span>
      {separator}
      {onList ? <span aria-current="page" className="font-semibold">{applications}</span> : (
        <>
          <Link href="/advisor" className="hover:underline">{applications}</Link>
          {separator}
          <span aria-current="page" className="font-semibold">{t("İnceleme", "Review")}</span>
        </>
      )}
    </nav>
  );
}
