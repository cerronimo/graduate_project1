import type { Metadata } from "next";
import { Inter } from "next/font/google";
import CoordinatorShell from "@/components/coordinator/shell";
import PanelShell from "@/components/panel-shell";
import { COORDINATOR_HOME, getCoordinator } from "@/lib/coordinator/applications";
import { CoordinatorLanguageProvider } from "./language-context";

export const metadata: Metadata = { title: "Koordinatör Paneli | STAMS" };

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export default async function CoordinatorLayout({ children }: { children: React.ReactNode }) {
  const coordinator = await getCoordinator();

  // PanelShell owns the existing login redirect and access-denied screen.
  if (!coordinator) return <PanelShell path={COORDINATOR_HOME} title="Koordinatör Paneli">{null}</PanelShell>;

  return (
    <CoordinatorLanguageProvider>
      <div className={inter.className}>
        <CoordinatorShell name={coordinator.fullName || coordinator.email}>{children}</CoordinatorShell>
      </div>
    </CoordinatorLanguageProvider>
  );
}
