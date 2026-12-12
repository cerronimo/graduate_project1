import type { Metadata } from "next";
import PanelShell from "@/components/panel-shell";

export const metadata: Metadata = {
  title: "Değerlendirici Paneli | STAMS",
};

export default function EvaluatorPage() {
  return (
    <PanelShell path="/evaluator" title="Değerlendirici Paneli">
      <h1 className="text-2xl font-bold text-[#0b2f66]">Değerlendirici Paneli</h1>
      <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
        Atanan raporlar, not ve geri bildirim ekranları burada olacak.
      </p>
    </PanelShell>
  );
}
