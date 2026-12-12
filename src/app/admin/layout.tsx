import type { Metadata } from "next";
import PanelShell from "@/components/panel-shell";
import { AdminLanguageProvider, AdminLanguageSwitch, AdminText } from "./language-context";

export const metadata: Metadata = {
  title: "Admin Paneli | STAMS",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminLanguageProvider>
      <PanelShell
        path="/admin"
        title="İdari Personel Paneli"
        headerTitle={<AdminText tr="İdari Personel Paneli" en="Administrative Staff Portal" />}
        headerActions={<AdminLanguageSwitch />}
        logoutLabel={<AdminText tr="Çıkış Yap" en="Sign out" />}
      >
        {children}
      </PanelShell>
    </AdminLanguageProvider>
  );
}
