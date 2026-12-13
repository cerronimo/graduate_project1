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
    <div lang={language} className="min-h-screen bg-white p-0 text-[#17213a] lg:p-4">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:bg-white focus:p-3">{t("İçeriğe geç", "Skip to content")}</a>
      <div className="min-h-screen overflow-hidden bg-white lg:flex lg:min-h-[calc(100vh-2rem)] lg:rounded-[20px]">
        <aside className="shrink-0 border-r border-gray-200 bg-white text-gray-900 lg:w-64 xl:w-72">
          <div className="flex items-center gap-3 border-b border-gray-200 px-6 py-5">
            <Image src="/emu-logo.png" alt={t("Doğu Akdeniz Üniversitesi logosu", "Eastern Mediterranean University logo")} width={52} height={52} className="h-13 w-13 shrink-0 rounded-full object-contain" priority />
            <div>
              <p className="text-2xl font-bold tracking-wide">STAMS</p>
              <p className="text-xs text-gray-500">{t("Koordinatör Paneli", "Coordinator Portal")}</p>
            </div>
          </div>
          <nav aria-label={t("Koordinatör menüsü", "Coordinator navigation")} className="flex flex-col gap-1 p-4">
            <Link href="/coordinator" aria-current={onList ? "page" : undefined} className="flex min-h-11 items-center gap-2.5 rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
              <Icon name="grid" size={16} />{applications}
            </Link>
          </nav>
        </aside>
        <div className="min-w-0 flex-1 bg-[#f1f2f4] lg:mt-10 lg:rounded-tl-[26px]">
          <header className="flex min-h-[74px] flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[#d3d6de] px-4 py-2 sm:px-7 xl:px-8">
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
              <span aria-hidden="true" className="hidden size-9 place-items-center rounded-full bg-[#212f6b] text-sm font-semibold text-white sm:grid">{displayName.charAt(0).toLocaleUpperCase("tr")}</span>
              <form action={logout}><button type="submit" className={outline}>{t("Çıkış Yap", "Sign out")}</button></form>
            </div>
          </header>
          <main id="main" tabIndex={-1} className="mx-auto max-w-[1600px] px-4 pt-7 pb-8 outline-none sm:px-7 xl:px-8 xl:pt-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
