import { departments } from "@/lib/config/departments";

type Language = "tr" | "en";

function format(value: string | null, language: Language, timeZone: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  // A fixed time zone keeps server and browser output identical.
  return new Intl.DateTimeFormat(language === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone,
  }).format(date);
}

/** For timestamps such as created_at. Null if the value is missing. */
export const formatTimestamp = (value: string | null, language: Language) => format(value, language, "Asia/Famagusta");

/** For calendar dates such as start_date, which have no time zone. Null if the value is missing. */
export const formatDate = (value: string | null, language: Language) => format(value, language, "UTC");

// Applications store the Turkish department name.
export function departmentLabel(value: string | null, language: Language) {
  const match = departments.find((item) => [item.code, item.nameTr, item.nameEn].some((name) => name === value));
  if (!match) return value;
  return language === "tr" ? match.nameTr : `${match.nameEn} (${match.code})`;
}
