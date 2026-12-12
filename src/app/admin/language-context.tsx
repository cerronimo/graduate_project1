"use client";

import { createContext, useContext, useState } from "react";

type AdminLanguage = "tr" | "en";

const AdminLanguageContext = createContext<{
  language: AdminLanguage;
  setLanguage: (value: AdminLanguage) => void;
} | null>(null);

export function AdminLanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<AdminLanguage>("tr");
  return (
    <AdminLanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </AdminLanguageContext.Provider>
  );
}

export function useAdminLanguage() {
  const context = useContext(AdminLanguageContext);
  if (!context) throw new Error("Admin language provider is missing");
  return context;
}

export function AdminText({ tr, en }: { tr: string; en: string }) {
  const { language } = useAdminLanguage();
  return <>{language === "tr" ? tr : en}</>;
}

export function AdminLanguageSwitch() {
  const { language, setLanguage } = useAdminLanguage();
  return (
    <div className="flex rounded-lg border border-white/40 p-1" role="group" aria-label={language === "tr" ? "Dil seçimi" : "Language selection"}>
      {(["tr", "en"] as const).map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={`rounded-md px-2 py-1 text-xs font-semibold ${language === option ? "bg-white text-[#0b2f66]" : "text-white hover:bg-white/10"}`}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
