import { createClient } from "@/lib/supabase/server";

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("tr-TR");
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[#0b2f66]">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function Placeholder({ title, text }: { title: string; text: string }) {
  return (
    <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="text-lg font-semibold text-[#0b2f66]">{title}</h2>
      <p className="mt-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
        {text}
      </p>
    </section>
  );
}

export default async function AdminPage() {
  const supabase = await createClient();

  const { data: profiles, count, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#0b2f66]">Admin Paneli</h1>
        <p className="mt-1 text-sm text-slate-500">
          Staj kayıtları, sigorta belgeleri ve idari işlemler.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Kayıtlı kullanıcı" value={count ?? "-"} />
        <StatCard label="Bekleyen sigorta belgesi" value="-" hint="Tablo hazır değil" />
        <StatCard label="Eksik belgeli kayıt" value="-" hint="Tablo hazır değil" />
        <StatCard label="Staj kaydı" value="-" hint="Tablo hazır değil" />
      </div>

      <Placeholder
        title="Sigorta Belgeleri"
        text="Sigorta belgeleri ve durumları (Bekliyor / Doğrulandı / Reddedildi) burada listelenecek. Başvuru ve belge tabloları oluşturulunca bağlanacak."
      />

      <Placeholder
        title="Staj Kayıtları"
        text="Öğrencilerin staj kayıtları, şirket bilgileri ve idari durumları burada listelenecek."
      />

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-[#0b2f66]">Kullanıcılar</h2>

        {error ? (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            Kullanıcılar okunamadı: {error.message}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">Ad Soyad</th>
                  <th className="px-3 py-2">E-posta</th>
                  <th className="px-3 py-2">Rol</th>
                  <th className="px-3 py-2">Kayıt Tarihi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles?.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2">{p.full_name ?? "-"}</td>
                    <td className="px-3 py-2">{p.email ?? "-"}</td>
                    <td className="px-3 py-2">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#1d6fb8]">
                        {p.role}
                      </span>
                    </td>
                    <td className="px-3 py-2">{formatDate(p.created_at)}</td>
                  </tr>
                ))}
                {!profiles?.length && (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                      Gösterilecek kullanıcı yok.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
