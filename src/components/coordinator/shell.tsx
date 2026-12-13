"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CoordinatorLanguageSwitch, useCoordinatorLanguage } from "@/app/coordinator/language-context";
import { logout } from "@/app/login/actions";
import { Icon, outline } from "@/components/advisor/ui";

export default function CoordinatorShell({ name, children }: { name: string | null; children: ReactNode }) {
  const { language, t } = useCoordinatorLanguage();
  const onList = usePathname() === "/coordinator";
  const displayName = name || t("Koordinatör", "Coordinator");
  const applications = t("Başvurular", "Applications");
  const separator = <span className="text-[#667083]" aria-hidden="true">/</span>;

  return (
    <div lang={language} className="min-h-screen bg-[#222e65] text-[#202b52] md:grid md:grid-cols-[218px_minmax(0,1fr)] xl:grid-cols-[238px_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-white focus:p-3">{t("İçeriğe geç", "Skip to content")}</a>
      <aside className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-white md:block md:px-5 md:py-[18px]">
        <div className="flex items-center gap-2.5 md:px-1">
          <Image src="/emu-logo.png" alt={t("Doğu Akdeniz Üniversitesi logosu", "Eastern Mediterranean University logo")} width={44} height={44} className="size-11 shrink-0 rounded-full object-contain" priority />
          <div>
            <p className="text-[21px] leading-6 font-bold tracking-[0.025em]">STAMS</p>
            <p className="text-sm text-[#d7def4]">{t("Koordinatör Paneli", "Coordinator Portal")}</p>
          </div>
        </div>
        <nav aria-label={t("Koordinatör menüsü", "Coordinator navigation")} className="md:mt-8">
          <Link href="/coordinator" aria-current={onList ? "page" : undefined} className="flex min-h-11 items-center gap-2.5 rounded-xl bg-[#f3f4fa] px-3.5 text-sm font-semibold text-[#222e65] hover:bg-white">
            <Icon name="grid" size={16} />{applications}
          </Link>
        </nav>
      </aside>
      <div className="min-w-0 bg-[#f0f1f4] md:mt-3 md:min-h-[calc(100vh-12px)] md:rounded-tl-[24px]">
        <header className="flex min-h-[66px] flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#dde0e8] px-4 py-2 sm:px-7 xl:px-8">
          <nav aria-label={t("Sayfa yolu", "Breadcrumb")} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
            <span className="size-2 rounded-full bg-[#28366c]" aria-hidden="true" />
            <span className="font-medium">STAMS</span>
            {separator}
            {onList ? <span aria-current="page" className="font-semibold">{applications}</span> : (
              <>
                <Link href="/coordinator" className="hover:underline">{applications}</Link>
                {separator}
                <span aria-current="page" className="font-semibold">{t("İnceleme", "Review")}</span>
              </>
            )}
          </nav>
          <div className="flex flex-wrap items-center gap-2.5">
            <CoordinatorLanguageSwitch />
            <span className="hidden text-sm font-medium sm:inline">{displayName}</span>
            <span aria-hidden="true" className="hidden size-9 place-items-center rounded-full bg-[#222e65] text-sm font-semibold text-white sm:grid">{displayName.charAt(0).toLocaleUpperCase("tr")}</span>
            <form action={logout}><button type="submit" className={outline}>{t("Çıkış Yap", "Sign out")}</button></form>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-[1600px] px-4 pt-7 pb-8 outline-none sm:px-7 xl:px-8 xl:pt-8">{children}</main>
      </div>
    </div>
  );
}
