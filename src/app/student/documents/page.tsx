"use client";

import DocumentsList from "@/components/student/documents-list";
import { useStudentLanguage } from "../language-context";
import { studentText } from "@/lib/student-translations";
import { mockIssuedDocuments } from "@/lib/mock/student";

export default function DocumentsPage() {
  const language = useStudentLanguage();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">{studentText(language, "Belgeler")}</h1>
        <p className="text-sm text-gray-500">
          {studentText(language, "Staj için gerekli belgeleri buradan yükle.")}
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="font-semibold">{studentText(language, "Üniversite tarafından verilen belgeler")}</h2>
        {mockIssuedDocuments.map((doc) => (
          <div
            key={doc.key}
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-gray-200 bg-white p-5"
          >
            <div className="max-w-xl">
              <p className="font-semibold">{studentText(language, doc.title)}</p>
              <p className="mt-1 text-sm text-gray-500">{studentText(language, doc.description)}</p>
            </div>
            {doc.fileHref ? (
              <div className="text-right text-sm">
                <a
                  href={doc.fileHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-600 hover:underline"
                >
                  {studentText(language, "Görüntüle")}
                </a>
                {doc.date && <p className="text-xs text-gray-500">{doc.date}</p>}
              </div>
            ) : (
              <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-600">
                {studentText(language, "Henüz yüklenmedi")}
              </span>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">{studentText(language, "Yüklemen gereken belgeler")}</h2>
        <DocumentsList />
      </section>
    </div>
  );
}
