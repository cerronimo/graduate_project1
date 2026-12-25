import { acceptanceTemplates, insuranceTemplate, trainingConfig } from "@/lib/config/training";
import { departments } from "@/lib/config/departments";

// The document checklist from the Student Portal Documents page, shared by the
// Student, Advisor and Coordinator portals. The database mirrors the
// required/conditional rules in public.application_required_document_items
// (supabase/migrations/20261218100100_application_documents.sql): change both together.

export const DOCUMENT_BUCKET = "application-documents";
export const MAX_FILE_MB = 5;
export const ACCEPTED_EXTENSIONS = ".pdf,.jpg,.jpeg,.png";

export const CHECKLIST_KEYS = ["acceptance", "insurance", "photo", "id-copy", "provizyon", "bank-receipt"] as const;
export type ChecklistKey = (typeof CHECKLIST_KEYS)[number];

export const isChecklistKey = (value: unknown): value is ChecklistKey =>
  typeof value === "string" && (CHECKLIST_KEYS as readonly string[]).includes(value);

type Text = [tr: string, en: string];
type Language = "tr" | "en";

/** What the checklist depends on, read from the application. */
export type ChecklistContext = {
  departmentCode: string | null;
  /** null when the application was saved before the question existed. */
  isTurkishCitizen: boolean | null;
  workingDays: number | null;
};

export type ChecklistItem = {
  key: ChecklistKey;
  title: Text;
  description: Text;
  required: boolean;
  templateHref?: string | null;
};

/** The items that apply to one application, in display order. */
export function checklistItems(context: ChecklistContext): ChecklistItem[] {
  const department = context.departmentCode ?? "";
  const days = context.workingDays;
  const total = days ? days * trainingConfig.dailyFeeTL : null;
  const fee = trainingConfig.dailyFeeTL;
  const from = trainingConfig.feeEffectiveFrom;

  const items: ChecklistItem[] = [
    {
      key: "acceptance",
      title: ["Staj Kabul Formu", "Internship Acceptance Form"],
      description: [
        `${department || "Bölümüne"} ait formu indir, firmaya doldurtup imza ve kaşe ile onaylat, taranmış halini yükle.`,
        `Download the form for ${department ? `the ${department} department` : "your department"}, have the company complete, sign and stamp it, then upload a scan.`,
      ],
      required: true,
      templateHref: acceptanceTemplates[department] ?? null,
    },
    {
      key: "insurance",
      title: ["Staj Sigorta Formu", "Internship Insurance Form"],
      description: [
        "Tüm öğrenciler doldurmak zorunda. Sigorta işlemleri üniversite tarafından yapılır.",
        "All students must complete this form. The university handles insurance procedures.",
      ],
      required: true,
      templateHref: insuranceTemplate,
    },
    {
      key: "photo",
      title: ["Vesikalık Fotoğraf (3 adet)", "Passport Photos (3)"],
      description: ["Fotokopi olmayan, güncel vesikalık fotoğraflar (taranmış hali).", "Three recent passport photos, not photocopies (scanned)."],
      required: true,
    },
    {
      key: "id-copy",
      title: ["Nüfus Cüzdanı veya Pasaport Fotokopisi", "Copy of ID Card or Passport"],
      description: ["Kimliğin ön ve arka yüzü.", "Front and back of your ID."],
      required: true,
    },
  ];

  // Required for Turkish citizens. Unknown is treated as required, as the
  // Documents page did before the question was asked on the application form.
  if (context.isTurkishCitizen !== false) {
    items.push({
      key: "provizyon",
      title: ["E-Devlet Provizyon (Müstehak) Sorgu Sonucu", "E-Government Health Coverage Eligibility Result"],
      description: [
        "Sadece TC vatandaşları için. sgk.gov.tr üzerinden alınan sorgu sonuç belgesi.",
        "Only for Turkish citizens. Obtain the eligibility result from sgk.gov.tr.",
      ],
      required: true,
    });
  }

  items.push({
    key: "bank-receipt",
    title: [`Banka Dekontu (${trainingConfig.bankName})`, `Bank Receipt (${trainingConfig.bankName})`],
    description: total
      ? [
          `Her iş günü için ${fee} TL (${from} tarihinden itibaren geçerli). Başvurundaki ${days} iş günü için toplam ${total.toLocaleString("tr-TR")} TL yatırılmalı.`,
          `Pay ${fee} TL per working day (effective from ${from}). Total for ${days} working days: ${total.toLocaleString("en-US")} TL.`,
        ]
      : [`Her iş günü için ${fee} TL (${from} tarihinden itibaren geçerli).`, `Pay ${fee} TL per working day (effective from ${from}).`],
    required: true,
  });

  return items;
}

/** Reads the checklist inputs stored on an application. */
export function checklistContext(application: {
  department: string | null;
  isTurkishCitizen?: string | null;
  workingDays?: string | number | null;
}): ChecklistContext {
  const match = departments.find((item) => [item.code, item.nameTr, item.nameEn].some((name) => name === application.department));
  const days = Number(application.workingDays);
  return {
    departmentCode: match?.code ?? null,
    isTurkishCitizen: application.isTurkishCitizen === "yes" ? true : application.isTurkishCitizen === "no" ? false : null,
    workingDays: Number.isFinite(days) && days > 0 ? days : null,
  };
}

/** The documents columns every portal reads. */
export const documentColumns = "id,application_id,checklist_item,file_name,verification_status,rejection_reason,verified_at,created_at,updated_at";

export type DocumentRow = {
  id: string;
  application_id: string;
  checklist_item: string | null;
  file_name: string;
  verification_status: "pending" | "verified" | "rejected";
  rejection_reason: string | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ItemState = "missing" | "uploaded" | "verified" | "rejected";

export type ChecklistEntry = { item: ChecklistItem; document: DocumentRow | null; state: ItemState };

export function checklistStatus(items: ChecklistItem[], documents: DocumentRow[]): ChecklistEntry[] {
  return items.map((item) => {
    const document = documents.find((row) => row.checklist_item === item.key) ?? null;
    const state: ItemState = !document ? "missing" : document.verification_status === "verified" ? "verified" : document.verification_status === "rejected" ? "rejected" : "uploaded";
    return { item, document, state };
  });
}

/** Required items that block submission (need "uploaded") or final approval (need "verified"). Optional items never block. */
export function blockingItems(entries: ChecklistEntry[], need: "uploaded" | "verified") {
  return entries.filter(({ item, state }) => item.required && (need === "verified" ? state !== "verified" : state === "missing" || state === "rejected"));
}

/** Labels for checklist keys returned by the database, for error messages. */
export function itemTitles(keys: string[], language: Language, context: ChecklistContext) {
  const all = checklistItems({ ...context, isTurkishCitizen: true });
  return keys.map((key) => {
    const item = all.find((entry) => entry.key === key);
    return item ? item.title[language === "tr" ? 0 : 1] : key;
  });
}
