import { mockEvaluation, type EvaluationItem } from "@/lib/mock/student";

const statusStyle: Record<EvaluationItem["status"], string> = {
  pending: "bg-gray-200 text-gray-600",
  received: "bg-yellow-100 text-yellow-800",
  graded: "bg-green-100 text-green-800",
};

const statusLabel: Record<EvaluationItem["status"], string> = {
  pending: "Bekleniyor",
  received: "İncelemede",
  graded: "Değerlendirildi",
};

export default function GradesPage() {
  const { items, finalResult, announcedAt } = mockEvaluation;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Değerlendirme / Not</h1>
        <p className="text-sm text-gray-500">
          Staj değerlendirmesinin sonuçları burada görünür.
        </p>
      </div>

      <section
        className={`rounded-lg border p-6 ${
          finalResult
            ? "border-green-200 bg-green-50"
            : "border-gray-200 bg-white"
        }`}
      >
        <p className="text-sm text-gray-500">Sonuç</p>
        <p className="mt-1 text-2xl font-bold">
          {finalResult ?? "Henüz açıklanmadı"}
        </p>
        <p className="mt-1 text-sm text-gray-500">
          {finalResult
            ? `Açıklanma tarihi: ${announcedAt ?? "—"}`
            : "Tüm değerlendirmeler tamamlandığında not burada yayınlanır."}
        </p>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Değerlendirme bileşenleri</h2>
        <ul className="divide-y divide-gray-100">
          {items.map((item) => (
            <li key={item.key} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.evaluator}</p>
                </div>
                <div className="flex items-center gap-3">
                  {item.result && (
                    <span className="text-sm font-semibold">{item.result}</span>
                  )}
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyle[item.status]}`}
                  >
                    {statusLabel[item.status]}
                  </span>
                </div>
              </div>
              {item.comment && (
                <p className="mt-2 rounded-md bg-gray-50 px-3 py-2 text-sm text-gray-700">
                  {item.comment}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
