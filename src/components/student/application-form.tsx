"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { departments, departmentName } from "@/lib/config/departments";
import { useStudentLanguage } from "@/app/student/language-context";
import { studentText } from "@/lib/student-translations";

type Field = {
  key: string;
  label: string;
  type?: string;
  required?: boolean;
  full?: boolean;
  options?: { value: string; label: string }[];
};

const studentFields: Field[] = [
  { key: "fullName", label: "Ad Soyad", required: true },
  { key: "idNo", label: "TC / KKTC Kimlik No", required: true },
  { key: "studentNo", label: "Öğrenci No", required: true },
  { key: "academicYear", label: "Öğretim Yılı (örn. 2026-2027)", required: true },
  // Decides whether the e-Devlet provizyon document is required (see src/lib/documents/checklist.ts).
  {
    key: "isTurkishCitizen",
    label: "TC vatandaşı mısınız?",
    required: true,
    options: [
      { value: "yes", label: "Evet" },
      { value: "no", label: "Hayır" },
    ],
  },
  {
    key: "department",
    label: "Program / Bölüm",
    required: true,
    options: departments.map((d) => ({
      value: d.code,
      label: `${d.nameTr} (${d.code})`,
    })),
  },
  { key: "faculty", label: "Fakülte", required: true },
  { key: "email", label: "E-posta", type: "email", required: true },
  { key: "phone", label: "Telefon (GSM)", type: "tel", required: true },
  { key: "address", label: "İkametgah Adresi", required: true, full: true },
];

const companyFields: Field[] = [
  { key: "startDate", label: "Staj Başlangıç Tarihi", type: "date", required: true },
  { key: "endDate", label: "Staj Bitiş Tarihi", type: "date", required: true },
  { key: "workingDays", label: "Süre (İş Günü)", type: "number", required: true },
  { key: "companyName", label: "Firma Adı", required: true, full: true },
  { key: "companyAddress", label: "Firma Adresi", required: true, full: true },
  { key: "serviceArea", label: "Üretim / Hizmet Alanı", required: true },
  { key: "companyPhone", label: "Firma Telefon", type: "tel", required: true },
  { key: "companyFax", label: "Faks (isteğe bağlı)", type: "tel" },
  { key: "companyEmail", label: "Firma E-posta", type: "email", required: true },
  { key: "companyWeb", label: "Web Adresi (isteğe bağlı)" },
  { key: "employerName", label: "Yetkili / İşveren Ad Soyad", required: true },
  { key: "employerDuty", label: "Yetkilinin Görevi", required: true },
  { key: "employerEmail", label: "Yetkili E-posta", type: "email", required: true },
  { key: "sgkNo", label: "İşveren S.G.K. Tescil No (isteğe bağlı)" },
];

const workAreas = [
  "Systems analysis and design",
  "Software design and development",
  "Software quality assurance and testing",
  "Developing software applications according to modern SDLC methodologies",
  "Network management and configuration",
  "Database management systems",
  "Communication systems",
  "Web applications",
  "Security of software and systems",
  "AI applications in industry",
];

const steps = [
  "Kişisel / Akademik",
  "Firma Bilgileri",
  "Çalışma Alanları",
  "Özet ve Kaydet",
];

const allFields = [...studentFields, ...companyFields];

export default function ApplicationForm() {
  const language = useStudentLanguage();
  const t = (text: string) => studentText(language, text);
  const localizedFields = (fields: Field[]) => fields.map((field) => ({
    ...field,
    label: t(field.label),
    options: field.key === "department" ? departments.map((department) => ({
      value: department.code,
      label: `${language === "tr" ? department.nameTr : department.nameEn} (${department.code})`,
    })) : field.options,
  }));
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Record<string, string>>({});
  const [areas, setAreas] = useState<string[]>([]);
  const [otherArea, setOtherArea] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  // The student's open draft, if any. Saving updates it instead of creating another.
  const [draftId, setDraftId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      setSignedIn(Boolean(user));
      if (!user) return;
      const [{ data: profile }, { data: student }, { data: draft }] = await Promise.all([
        supabase.from("profiles").select("full_name,email,role").eq("id", user.id).single(),
        supabase.from("student_profiles").select("student_number,department,faculty,phone_number").eq("id", user.id).maybeSingle(),
        supabase.from("internship_applications").select("id,application_details").eq("student_id", user.id).eq("status", "draft")
          .order("created_at", { ascending: false }).limit(1).maybeSingle(),
      ]);
      if (!active) return;
      if (profile?.role !== "student") {
        setError("Bu formu göndermek için öğrenci hesabıyla giriş yapın.");
        return;
      }
      setValues((previous) => ({
        ...previous,
        fullName: profile.full_name ?? previous.fullName ?? "",
        email: profile.email ?? user.email ?? "",
        studentNo: student?.student_number ?? "",
        department: departments.find((item) => item.code === student?.department || item.nameEn === student?.department || item.nameTr === student?.department)?.code ?? "",
        faculty: student?.faculty ?? "Mühendislik Fakültesi",
        phone: student?.phone_number ?? "",
      }));
      if (draft) {
        const { areas: savedAreas, otherArea: savedOther, ...saved } = (draft.application_details ?? {}) as Record<string, unknown>;
        setDraftId(draft.id as string);
        setValues((previous) => ({
          ...previous,
          ...Object.fromEntries(Object.entries(saved).filter(([, value]) => typeof value === "string")) as Record<string, string>,
        }));
        if (Array.isArray(savedAreas)) setAreas(savedAreas.filter((area): area is string => typeof area === "string"));
        if (typeof savedOther === "string") setOtherArea(savedOther);
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, []);

  function setValue(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function toggleArea(area: string) {
    setAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  }

  function validate(currentStep: number): string {
    if (currentStep === 0 || currentStep === 1) {
      const fields = currentStep === 0 ? studentFields : companyFields;
      const missing = fields.filter((f) => f.required && !values[f.key]?.trim());
      if (missing.length > 0) {
        return `Lütfen zorunlu alanları doldurun: ${missing
          .map((f) => f.label)
          .join(", ")}`;
      }
      if (
        currentStep === 1 &&
        values.startDate &&
        values.endDate &&
        values.endDate <= values.startDate
      ) {
        return "Bitiş tarihi, başlangıç tarihinden sonra olmalı.";
      }
    }
    if (currentStep === 2 && areas.length === 0 && !otherArea.trim()) {
      return "En az bir çalışma alanı seçin.";
    }
    return "";
  }

  function next() {
    const message = validate(step);
    setError(message);
    if (!message) setStep(step + 1);
  }

  function back() {
    setError("");
    setStep(step - 1);
  }

  async function submit() {
    for (let index = 0; index < 3; index++) {
      const message = validate(index);
      if (message) {
        setStep(index);
        setError(message);
        return;
      }
    }
    if (!confirmed) {
      setError("Kaydetmek için bilgilerin doğru olduğunu onaylayın.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) throw new Error("Oturum bulunamadı. Önce giriş yapın.");
      const { data: profile, error: profileError } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profileError || profile?.role !== "student") throw new Error("Öğrenci hesabıyla giriş yapın.");

      const { data: student, error: studentError } = await supabase.from("student_profiles")
        .select("student_number,department").eq("id", user.id).maybeSingle();
      if (studentError) throw studentError;
      const selectedDepartment = departments.find((item) => item.code === values.department);
      if (!selectedDepartment) throw new Error("Geçerli bir bölüm seçin.");
      if (student && (student.student_number !== values.studentNo.trim() || ![selectedDepartment.code, selectedDepartment.nameEn, selectedDepartment.nameTr].includes(student.department))) {
        throw new Error("Öğrenci numarası veya bölüm, kayıtlı öğrenci profilinizle eşleşmiyor.");
      }
      if (!student) {
        const { error: insertStudentError } = await supabase.from("student_profiles").insert({
          id: user.id,
          student_number: values.studentNo.trim(),
          department: selectedDepartment.nameEn,
          faculty: values.faculty.trim(),
          phone_number: values.phone.trim(),
        });
        if (insertStudentError) throw insertStudentError;
      }

      const fields = {
        student_name: values.fullName.trim(),
        student_number: values.studentNo.trim(),
        department: selectedDepartment.nameTr,
        company_name: values.companyName.trim(),
        company_address: values.companyAddress.trim(),
        company_email: values.companyEmail.trim(),
        company_phone: values.companyPhone.trim(),
        start_date: values.startDate,
        end_date: values.endDate,
        application_details: { ...values, areas, otherArea },
      };
      // The application stays a draft: the student uploads documents and
      // submits it from the Documents page, where the server checks them.
      const { data: application, error: saveError } = draftId
        ? await supabase.from("internship_applications").update({ ...fields, updated_at: new Date().toISOString() })
            .eq("id", draftId).eq("status", "draft").select("id").maybeSingle()
        : await supabase.from("internship_applications").insert({ ...fields, student_id: user.id, status: "draft" })
            .select("id").single();
      if (saveError || !application) throw saveError ?? new Error("Taslak kaydedilemedi.");
      setDraftId(application.id as string);
      router.push("/student/documents");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Taslak kaydedilemedi.");
      setSaving(false);
    }
  }

  function renderFields(fields: Field[]) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className={`block ${f.full ? "md:col-span-2" : ""}`}>
            <span className="mb-1 block text-sm font-medium text-gray-700">
              {t(f.label)}
              {f.required && <span className="text-red-600"> *</span>}
            </span>
            {f.options ? (
              <select
                value={values[f.key] ?? ""}
                onChange={(e) => setValue(f.key, e.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="">{t("Seçiniz")}</option>
                {(f.key === "department" ? localizedFields([f])[0].options ?? [] : f.options).map((o) => (
                  <option key={o.value} value={o.value}>
                    {f.key === "department" ? o.label : t(o.label)}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={f.type ?? "text"}
                value={f.key === "faculty" && values[f.key] === "Mühendislik Fakültesi" ? t(values[f.key]) : values[f.key] ?? ""}
                onChange={(e) => setValue(f.key, e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none"
              />
            )}
          </label>
        ))}
      </div>
    );
  }

  if (signedIn === false) {
    return <div className="rounded-lg border bg-white p-6">{t("Başvuru için öğrenci hesabıyla giriş yapın.")} <Link className="font-semibold text-blue-600 underline" href="/login?next=/student/application">{t("Giriş yap")}</Link></div>;
  }

  if (signedIn === null) return <p>{t("Oturum kontrol ediliyor...")}</p>;

  return (
    <div className="space-y-6">
      {draftId && (
        <p className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
          {t("Taslak başvurun yüklendi. Değişikliklerini kaydedip belgelerine devam edebilirsin.")}
        </p>
      )}
      <ol className="flex flex-wrap gap-2">
        {steps.map((label, i) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              i === step
                ? "bg-blue-600 text-white"
                : i < step
                ? "bg-green-600 text-white"
                : "bg-gray-200 text-gray-600"
            }`}
          >
              {i + 1}. {t(label)}
          </li>
        ))}
      </ol>

      <div className="rounded-lg border border-gray-200 bg-white p-6">
        {step === 0 && (
          <>
            <h2 className="mb-4 font-semibold">{t("Kişisel ve akademik bilgiler")}</h2>
            {renderFields(studentFields)}
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="mb-4 font-semibold">
              {t("Staj yapılacak yer ve yetkili bilgileri")}
            </h2>
            {renderFields(companyFields)}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="mb-1 font-semibold">{t("Öğrencinin yapacağı işler")}</h2>
            <p className="mb-4 text-sm text-gray-500">
              {t("Uygun olanların hepsini işaretle.")}
            </p>
            <div className="space-y-2">
              {workAreas.map((area) => (
                <label key={area} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={areas.includes(area)}
                    onChange={() => toggleArea(area)}
                    className="mt-0.5"
                  />
                  <span>{t(area)}</span>
                </label>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="mb-1 block text-sm font-medium text-gray-700">
                {t("Diğer (bölüm onayı gerekir)")}
              </span>
              <input
                type="text"
                value={otherArea}
                onChange={(e) => setOtherArea(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </label>
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="mb-4 font-semibold">{t("Özet")}</h2>
            <dl className="grid gap-x-6 gap-y-3 md:grid-cols-2">
              {allFields.map((f) => (
                <div key={f.key} className={f.full ? "md:col-span-2" : ""}>
                  <dt className="text-xs text-gray-500">{t(f.label)}</dt>
                  <dd className="text-sm font-medium">
                    {f.key === "department"
                      ? language === "tr" ? departmentName(values[f.key] ?? "") || "—" : departments.find((department) => department.code === values[f.key])?.nameEn ?? "—"
                      : f.key === "faculty" ? t(values[f.key]?.trim() || "—")
                      : f.options ? t(f.options.find((option) => option.value === values[f.key])?.label ?? "—")
                      : values[f.key]?.trim() || "—"}
                  </dd>
                </div>
              ))}
              <div className="md:col-span-2">
                <dt className="text-xs text-gray-500">{t("Çalışma alanları")}</dt>
                <dd className="text-sm font-medium">
                  {[...areas.map(t), otherArea.trim() && `${t("Diğer")}: ${otherArea.trim()}`]
                    .filter(Boolean)
                    .join(", ")}
                </dd>
              </div>
            </dl>
            <label className="mt-6 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5"
              />
              <span>{t("Yukarıdaki bilgilerin doğru olduğunu beyan ederim.")}</span>
            </label>
          </>
        )}

        {error && <p className="mt-4 text-sm text-red-600">{language === "en" && error.startsWith("Lütfen zorunlu alanları doldurun: ") ? `${t("Lütfen zorunlu alanları doldurun")}: ${error.slice("Lütfen zorunlu alanları doldurun: ".length).split(", ").map(t).join(", ")}` : t(error)}</p>}
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={back}
          disabled={step === 0}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium disabled:opacity-40"
        >
          {t("Geri")}
        </button>
        {step < steps.length - 1 ? (
          <button
            type="button"
            onClick={next}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {t("İleri")}
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={saving}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            {saving ? t("Kaydediliyor...") : t("Kaydet ve belgelere geç")}
          </button>
        )}
      </div>
    </div>
  );
}
