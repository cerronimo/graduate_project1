import Image from "next/image";
import SignOutButton from "./sign-out-button";
import { getPortalOverview, type PortalRole } from "@/lib/portal-overview";

const statusLabels: Record<string, string> = {
  draft: "Taslak",
  pending: "Onay bekliyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
  completed: "Tamamlandı",
};

export default async function PortalOverview({ role }: { role: PortalRole }) {
  const { name, applications } = await getPortalOverview(role);
  const admin = role === "admin";
  const title = admin ? "Yönetici Paneli" : "Koordinatör Modülü";
  return (
    <main className="min-h-screen bg-[#f4f6fa] text-slate-900">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b bg-white px-6 py-5 md:px-10">
        <div className="flex items-center gap-3">
          <Image src="/emu-logo.png" alt="EMU" width={48} height={48} className="rounded-full" />
          <div><p className="text-xl font-bold text-[#172c6b]">STAMS</p><p className="text-xs text-slate-500">{title}</p></div>
        </div>
        <div className="flex items-center gap-4"><span className="font-medium">{name}</span><SignOutButton /></div>
      </header>
      <div className="mx-auto max-w-6xl space-y-7 px-6 py-10">
        <div><h1 className="text-3xl font-bold text-[#172c6b]">{title}</h1><p className="mt-2 text-slate-600">{admin ? "Sistemdeki başvurular" : "Size atanan başvurular"}</p></div>
        <section className="grid gap-4 sm:grid-cols-3">
          {[
            ["Toplam başvuru", applications.length],
            ["Onay bekleyen", applications.filter((item) => item.status === "pending").length],
            ["Tamamlanan", applications.filter((item) => item.status === "completed").length],
          ].map(([label, count]) => <div key={label} className="rounded-xl bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-[#172c6b]">{count}</p></div>)}
        </section>
        <section className="overflow-x-auto rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold">Başvurular</h2>
          {applications.length === 0 ? <p className="text-slate-500">Henüz başvuru yok.</p> : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead><tr className="border-b text-slate-500"><th className="pb-3">Öğrenci</th><th className="pb-3">Bölüm</th><th className="pb-3">Şirket</th><th className="pb-3">Tarih</th><th className="pb-3">Durum</th></tr></thead>
              <tbody>{applications.map((item) => <tr key={item.id} className="border-b last:border-0"><td className="py-4 font-medium">{item.student_name ?? "Öğrenci"}<span className="block text-xs font-normal text-slate-500">{item.student_number}</span></td><td className="py-4">{item.department}</td><td className="py-4">{item.company_name}</td><td className="py-4">{new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(new Date(item.created_at))}</td><td className="py-4">{statusLabels[item.status] ?? item.status}</td></tr>)}</tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}
