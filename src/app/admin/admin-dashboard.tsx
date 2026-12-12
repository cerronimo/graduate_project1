"use client";

import { useAdminLanguage } from "./language-context";

type Application = {
  id: string;
  student_name: string | null;
  student_number: string | null;
  department: string | null;
  company_name: string | null;
  status: string;
  created_at: string;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  created_at: string;
};

type Student = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string;
  student_number: string | null;
  department: string | null;
};

function formatDate(value: string | null, language: "tr" | "en") {
  if (!value) return "-";
  const date = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!date) return "-";
  const [, year, month, day] = date;
  return language === "tr" ? `${day}.${month}.${year}` : `${day}/${month}/${year}`;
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

export default function AdminDashboard({
  applications,
  profiles,
  userCount,
  profileError,
  students,
  studentsError,
}: {
  applications: Application[];
  profiles: Profile[];
  userCount: number | null;
  profileError: string | null;
  students: Student[];
  studentsError: string | null;
}) {
  const { language } = useAdminLanguage();
  const t = (tr: string, en: string) => language === "tr" ? tr : en;
  const statusLabels: Record<string, [string, string]> = {
    draft: ["Taslak", "Draft"],
    pending: ["Onay bekliyor", "Pending"],
    approved: ["Onaylandı", "Approved"],
    rejected: ["Reddedildi", "Rejected"],
    completed: ["Tamamlandı", "Completed"],
  };
  const roleLabels: Record<string, [string, string]> = {
    student: ["Öğrenci", "Student"],
    evaluator: ["Değerlendirici", "Evaluator"],
    coordinator: ["Koordinatör", "Coordinator"],
    advisor: ["Danışman", "Advisor"],
    admin: ["Yönetici", "Admin"],
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#0b2f66]">{t("Admin Paneli", "Admin Portal")}</h1>
        <p className="mt-1 text-sm text-slate-500">
          {t("Staj kayıtları, sigorta belgeleri ve idari işlemler.", "Internship records, insurance documents and administrative tasks.")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("Kayıtlı kullanıcı", "Registered users")} value={userCount ?? "-"} />
        <StatCard label={t("Toplam başvuru", "Total applications")} value={applications.length} />
        <StatCard label={t("Onay bekleyen", "Pending")} value={applications.filter((item) => item.status === "pending").length} />
        <StatCard label={t("Tamamlanan", "Completed")} value={applications.filter((item) => item.status === "completed").length} />
      </div>

      <section className="overflow-x-auto rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-5 text-lg font-semibold text-[#0b2f66]">{t("Başvurular", "Applications")}</h2>
        {applications.length === 0 ? <p className="text-sm text-slate-500">{t("Henüz başvuru yok.", "No applications yet.")}</p> : (
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead><tr className="border-b text-slate-500"><th className="pb-3">{t("Öğrenci", "Student")}</th><th className="pb-3">{t("Bölüm", "Department")}</th><th className="pb-3">{t("Şirket", "Company")}</th><th className="pb-3">{t("Tarih", "Date")}</th><th className="pb-3">{t("Durum", "Status")}</th></tr></thead>
            <tbody>{applications.map((item) => <tr key={item.id} className="border-b last:border-0"><td className="py-4 font-medium">{item.student_name ?? t("Öğrenci", "Student")}<span className="block text-xs font-normal text-slate-500">{item.student_number}</span></td><td className="py-4">{item.department}</td><td className="py-4">{item.company_name}</td><td className="py-4">{formatDate(item.created_at, language)}</td><td className="py-4">{statusLabels[item.status]?.[language === "tr" ? 0 : 1] ?? item.status}</td></tr>)}</tbody>
          </table>
        )}
      </section>

      <section className="overflow-x-auto rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-[#0b2f66]">{t("Öğrenciler", "Students")}</h2>
        {studentsError ? (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {t("Öğrenciler okunamadı:", "Could not load students:")} {studentsError}
          </p>
        ) : students.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("Henüz kayıtlı öğrenci yok.", "No students registered yet.")}</p>
        ) : (
          <table className="mt-4 w-full min-w-[680px] text-left text-sm">
            <thead className="border-b text-slate-500"><tr>
              <th className="px-3 py-2">{t("Ad Soyad", "Full name")}</th>
              <th className="px-3 py-2">{t("Öğrenci No", "Student number")}</th>
              <th className="px-3 py-2">{t("Bölüm", "Department")}</th>
              <th className="px-3 py-2">{t("E-posta", "Email")}</th>
              <th className="px-3 py-2">{t("Kayıt Tarihi", "Registration date")}</th>
            </tr></thead>
            <tbody className="divide-y divide-slate-100">{students.map((student) => (
              <tr key={student.id}>
                <td className="px-3 py-3 font-medium">{student.full_name ?? "-"}</td>
                <td className="px-3 py-3">{student.student_number ?? "-"}</td>
                <td className="px-3 py-3">{student.department ?? "-"}</td>
                <td className="px-3 py-3">{student.email ?? "-"}</td>
                <td className="px-3 py-3">{formatDate(student.created_at, language)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </section>

      <Placeholder
        title={t("Sigorta Belgeleri", "Insurance Documents")}
        text={t("Sigorta belgeleri ve durumları (Bekliyor / Doğrulandı / Reddedildi) burada listelenecek. Başvuru ve belge tabloları oluşturulunca bağlanacak.", "Insurance documents and statuses (Pending / Verified / Rejected) will appear here when the application and document tables are connected.")}
      />

      <Placeholder
        title={t("Staj Kayıtları", "Internship Records")}
        text={t("Öğrencilerin staj kayıtları, şirket bilgileri ve idari durumları burada listelenecek.", "Students' internship records, company details and administrative statuses will appear here.")}
      />

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-[#0b2f66]">{t("Kullanıcılar", "Users")}</h2>

        {profileError ? (
          <p className="mt-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {t("Kullanıcılar okunamadı:", "Could not load users:")} {profileError}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-3 py-2">{t("Ad Soyad", "Full name")}</th>
                  <th className="px-3 py-2">{t("E-posta", "Email")}</th>
                  <th className="px-3 py-2">{t("Rol", "Role")}</th>
                  <th className="px-3 py-2">{t("Kayıt Tarihi", "Registration date")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {profiles?.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-2">{p.full_name ?? "-"}</td>
                    <td className="px-3 py-2">{p.email ?? "-"}</td>
                    <td className="px-3 py-2">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#1d6fb8]">
                        {roleLabels[p.role]?.[language === "tr" ? 0 : 1] ?? p.role}
                      </span>
                    </td>
                    <td className="px-3 py-2">{formatDate(p.created_at, language)}</td>
                  </tr>
                ))}
                {!profiles?.length && (
                  <tr>
                    <td colSpan={4} className="px-3 py-6 text-center text-slate-500">
                      {t("Gösterilecek kullanıcı yok.", "No users to display.")}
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
