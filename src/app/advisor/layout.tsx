import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AdvisorShell from "@/components/advisor/shell";
import PanelShell from "@/components/panel-shell";
import { ADVISOR_HOME, getAdvisor } from "@/lib/advisor/applications";
import { AdvisorLanguageProvider } from "./language-context";

export const metadata: Metadata = { title: "Danışman Paneli | STAMS" };

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export default async function AdvisorLayout({ children }: { children: React.ReactNode }) {
  const advisor = await getAdvisor();

  // PanelShell owns the existing login redirect and access-denied screen.
  if (!advisor) return <PanelShell path={ADVISOR_HOME} title="Danışman Paneli">{null}</PanelShell>;

  return (
    <AdvisorLanguageProvider>
      <div className={inter.className}>
        <AdvisorShell name={advisor.fullName || advisor.email}>{children}</AdvisorShell>
      </div>
    </AdvisorLanguageProvider>
  );
}
