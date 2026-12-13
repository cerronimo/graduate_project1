"use client";

import { createContext, useContext, useState } from "react";

export type AdvisorLanguage = "tr" | "en";

const AdvisorLanguageContext = createContext<{
  language: AdvisorLanguage;
  setLanguage: (value: AdvisorLanguage) => void;
} | null>(null);

// Same behaviour as the other portals: Turkish by default, kept while moving
// between pages of the portal, not saved across a reload.
export function AdvisorLanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<AdvisorLanguage>("tr");
  return (
    <AdvisorLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </AdvisorLanguageContext.Provider>
  );
}

export function useAdvisorLanguage() {
  const context = useContext(AdvisorLanguageContext);
  if (!context) throw new Error("Advisor language provider is missing");
  const t = (tr: string, en: string) => context.language === "tr" ? tr : en;
  return { ...context, t };
}

export function AdvisorLanguageSwitch() {
  const { language, setLanguage, t } = useAdvisorLanguage();
  return (
    <div className="flex rounded-lg border border-[#d9deea] bg-white p-1" role="group" aria-label={t("Dil seçimi", "Language selection")}>
      {(["tr", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={`rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${language === option ? "bg-[#222e65] text-white" : "text-[#545e72] hover:bg-[#eef0f6]"}`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
