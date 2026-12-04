import Link from "next/link";
import {
  applicationStages,
  mockInternship,
  mockStatusHistory,
  mockSummary,
} from "@/lib/mock/student";

const dotStyle = {
  done: "bg-green-600 text-white",
  current: "bg-blue-600 text-white ring-4 ring-blue-100",
  todo: "bg-gray-200 text-gray-600",
} as const;

const stateLabel = {
  done: "Tamamlandı",
  current: "Devam ediyor",
  todo: "Bekliyor",
} as const;

export default function StatusPage() {
  const doneCount = applicationStages.filter((s) => s.state === "done").length;
  const percent = Math.round((doneCount / applicationStages.length) * 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Başvuru Durumu</h1>
        <p className="text-sm text-gray-500">
          Staj sürecinin hangi aşamada olduğunu buradan takip et.
        </p>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Güncel durum</p>
          <p className="mt-1 font-semibold">{mockSummary.applicationStatus}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Firma</p>
          <p className="mt-1 font-semibold">{mockInternship.companyName}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Staj tarihleri</p>
          <p className="mt-1 font-semibold">
            {mockInternship.startDate} – {mockInternship.endDate}
          </p>
          <p className="text-xs text-gray-500">{mockInternship.workingDays} iş günü</p>
        </div>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-6">
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-semibold">İlerleme</span>
            <span className="text-gray-500">
              {doneCount} / {applicationStages.length} aşama
            </span>
          </div>
          <div className="h-2 rounded-full bg-gray-200">
            <div
              className="h-2 rounded-full bg-green-600"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>

        <ol>
          {applicationStages.map((stage, i) => (
            <li key={stage.key} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${dotStyle[stage.state]}`}
                >
                  {stage.state === "done" ? "✓" : i + 1}
                </span>
                {i < applicationStages.length - 1 && (
                  <span
                    className={`w-0.5 flex-1 ${
                      stage.state === "done" ? "bg-green-600" : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
              <div className="pb-6">
                <p className="font-medium">
                  {stage.label}{" "}
                  <span className="text-xs font-normal text-gray-500">
                    · {stateLabel[stage.state]}
                    {stage.date && ` · ${stage.date}`}
                  </span>
                </p>
                {stage.note && (
                  <p className="mt-0.5 text-sm text-gray-500">{stage.note}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 font-semibold">Hareket geçmişi</h2>
        <ul className="divide-y divide-gray-100">
          {mockStatusHistory.map((event) => (
            <li key={event.date} className="py-3 text-sm">
              <p>
                <span className="font-medium">{event.actor}:</span> {event.message}
              </p>
              <p className="text-xs text-gray-500">{event.date}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-gray-500">
        Başvuru bilgilerini kontrol etmek için{" "}
        <Link href="/student/application" className="text-blue-600 hover:underline">
          Staj Başvurusu
        </Link>{" "}
        sayfasına git.
      </p>
    </div>
  );
}
