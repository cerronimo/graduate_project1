export const mockStudent = {
  name: "Örnek Öğrenci",
  studentNo: "21000000",
  department: "Yazılım Mühendisliği",
  departmentCode: "CMSE",
  isTurkishCitizen: true,
};

export const mockInternship = {
  workingDays: 30,
  companyName: "Örnek Yazılım A.Ş.",
  startDate: "06.07.2027",
  endDate: "14.08.2027",
};

export type StageState = "done" | "current" | "todo";

export const applicationStages: {
  key: string;
  label: string;
  state: StageState;
  date?: string;
  note?: string;
}[] = [
  {
    key: "application",
    label: "Başvuru",
    state: "done",
    date: "13.11.2026",
    note: "Başvuru formu gönderildi.",
  },
  {
    key: "advisor",
    label: "Advisor Onayı",
    state: "done",
    date: "16.11.2026",
    note: "Advisor başvuruyu onayladı.",
  },
  {
    key: "coordinator",
    label: "Coordinator Onayı",
    state: "current",
    note: "Staj koordinatörünün incelemesi bekleniyor.",
  },
  {
    key: "documents",
    label: "Belgeler",
    state: "todo",
    note: "Acceptance Form, sigorta formu ve diğer belgeler doğrulanacak.",
  },
  {
    key: "internship",
    label: "Staj",
    state: "todo",
    note: `${mockInternship.startDate} – ${mockInternship.endDate}`,
  },
  {
    key: "reports",
    label: "Report / Logbook",
    state: "todo",
    note: "Staj bitiminden sonra rapor ve logbook teslim edilecek.",
  },
  {
    key: "evaluation",
    label: "Değerlendirme",
    state: "todo",
    note: "Komisyon değerlendirmesi ve not açıklanması.",
  },
];

export const mockStatusHistory = [
  {
    date: "16.11.2026 14:20",
    actor: "Advisor",
    message: "Başvuru onaylandı.",
  },
  {
    date: "13.11.2026 23:47",
    actor: "Öğrenci",
    message: "Staj başvuru formu gönderildi.",
  },
];

export const mockTasks = [
  { title: "Acceptance Letter yükle", due: "30 Kasım 2026", href: "/student/documents" },
  { title: "Sigorta belgesini yükle", due: "10 Aralık 2026", href: "/student/documents" },
  { title: "Staj raporunu teslim et", due: "15 Eylül 2027", href: "/student/reports" },
  { title: "Logbook'u teslim et", due: "15 Eylül 2027", href: "/student/logbook" },
];

export const mockSummary = {
  applicationStatus: "Coordinator onayı bekleniyor",
  documentsUploaded: 1,
  documentsTotal: 6,
  grade: null as string | null,
};

// Üniversite tarafından öğrenciye verilen belgeler (öğrenci sadece görüntüler).
export const mockIssuedDocuments: {
  key: string;
  title: string;
  description: string;
  fileHref: string | null;
  date?: string;
}[] = [
  {
    key: "sgk-entry",
    title: "SGK İşe Giriş Bildirgesi",
    description:
      "Sigorta girişin üniversite tarafından staj başlangıcından önce yapılır. Belge yüklendiğinde buradan görüntüleyebilirsin.",
    fileHref: null,
  },
];

export const submissionDeadline = "15 Eylül 2027";

export type EvaluationItem = {
  key: string;
  label: string;
  evaluator: string;
  status: "pending" | "received" | "graded";
  result?: string;
  comment?: string;
};

export const mockEvaluation: {
  items: EvaluationItem[];
  finalResult: string | null;
  announcedAt?: string;
} = {
  items: [
    {
      key: "company",
      label: "Firma Değerlendirme Formu",
      evaluator: "Firma yetkilisi",
      status: "pending",
    },
    {
      key: "report",
      label: "Staj Raporu",
      evaluator: "Staj komisyonu",
      status: "pending",
    },
    {
      key: "logbook",
      label: "Logbook",
      evaluator: "Staj komisyonu",
      status: "pending",
    },
  ],
  finalResult: null,
};
