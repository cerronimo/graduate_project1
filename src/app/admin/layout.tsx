import type { Metadata } from "next";
import PanelShell from "@/components/panel-shell";

export const metadata: Metadata = {
  title: "Admin Paneli | STAMS",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PanelShell path="/admin" title="İdari Personel Paneli">
      {children}
    </PanelShell>
  );
}
