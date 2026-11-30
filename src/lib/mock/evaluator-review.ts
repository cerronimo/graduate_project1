export type ReviewEntry = {
  date: string;
  hours: number;
  work: { tr: string; en: string };
};

export type ReviewDetails = {
  title: { tr: string; en: string };
  summary: { tr: string; en: string };
  entries: ReviewEntry[];
};

export const reviewDetails: Record<string, ReviewDetails> = {
  "ST-2026-001": {
    title: { tr: "Yazılım Geliştirme Staj Raporu", en: "Software Development Internship Report" },
    summary: { tr: "Web uygulamasının arayüz geliştirme, API entegrasyonu ve test süreçlerini özetleyen örnek rapor açıklaması.", en: "Sample report summary covering interface development, API integration, and testing in a web application." },
    entries: [
      { date: "2026-08-03", hours: 8, work: { tr: "Proje gereksinimleri ve geliştirme ortamı incelendi.", en: "Reviewed project requirements and the development environment." } },
      { date: "2026-08-04", hours: 8, work: { tr: "Arayüz bileşenleri geliştirildi ve gözden geçirildi.", en: "Developed and reviewed interface components." } },
      { date: "2026-08-05", hours: 7, work: { tr: "API bağlantısı test edildi ve bulgular belgelendi.", en: "Tested the API connection and documented findings." } },
    ],
  },
  "ST-2026-002": {
    title: { tr: "Sistem Geliştirme Staj Raporu", en: "Systems Development Internship Report" },
    summary: { tr: "Veri akışı, arayüz ve yazılım testi çalışmalarını özetleyen örnek rapor açıklaması.", en: "Sample report summary covering data flow, interface work, and software testing." },
    entries: [
      { date: "2026-07-20", hours: 8, work: { tr: "Sistem mimarisi ve veri akışı incelendi.", en: "Reviewed the system architecture and data flow." } },
      { date: "2026-07-21", hours: 8, work: { tr: "Form doğrulama senaryoları hazırlandı.", en: "Prepared form validation scenarios." } },
      { date: "2026-07-22", hours: 6, work: { tr: "Test sonuçları raporlandı.", en: "Reported test results." } },
    ],
  },
  "ST-2026-003": {
    title: { tr: "Yapay Zekâ Staj Raporu", en: "Artificial Intelligence Internship Report" },
    summary: { tr: "Veri hazırlama ve model değerlendirme çalışmalarını özetleyen örnek rapor açıklaması.", en: "Sample report summary covering data preparation and model evaluation." },
    entries: [],
  },
  "ST-2026-004": {
    title: { tr: "Yazılım Projesi Staj Raporu", en: "Software Project Internship Report" },
    summary: { tr: "Planlama, uygulama ve kalite kontrol çalışmalarını özetleyen örnek rapor açıklaması.", en: "Sample report summary covering planning, implementation, and quality checks." },
    entries: [
      { date: "2026-07-06", hours: 8, work: { tr: "Görev planı oluşturuldu.", en: "Created the task plan." } },
      { date: "2026-07-07", hours: 8, work: { tr: "Uygulama modülleri geliştirildi.", en: "Developed application modules." } },
      { date: "2026-07-08", hours: 8, work: { tr: "Kod gözden geçirme ve test yapıldı.", en: "Performed code review and testing." } },
    ],
  },
};
