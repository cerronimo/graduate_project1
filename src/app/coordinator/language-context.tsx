"use client";

import { createContext, useContext, useState } from "react";

export type CoordinatorLanguage = "tr" | "en";

const CoordinatorLanguageContext = createContext<{
  language: CoordinatorLanguage;
  setLanguage: (value: CoordinatorLanguage) => void;
} | null>(null);

// Same behaviour as the other portals: Turkish by default, kept while moving
// between pages of the portal, not saved across a reload.
export function CoordinatorLanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<CoordinatorLanguage>("tr");
  return (
    <CoordinatorLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </CoordinatorLanguageContext.Provider>
  );
}

export function useCoordinatorLanguage() {
  const context = useContext(CoordinatorLanguageContext);
  if (!context) throw new Error("Coordinator language provider is missing");
  const t = (tr: string, en: string) => context.language === "tr" ? tr : en;
  return { ...context, t };
}

export function CoordinatorLanguageSwitch() {
  const { language, setLanguage, t } = useCoordinatorLanguage();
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
