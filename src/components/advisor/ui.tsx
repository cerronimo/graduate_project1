"use client";

import type { ReactNode } from "react";
import { useAdvisorLanguage } from "@/app/advisor/language-context";
import { statusInfo, type StatusTone } from "@/lib/advisor/status";

export const card = "rounded-2xl border border-[#e3e6ed] bg-white shadow-[0_3px_8px_#17244c06]";
export const control = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:border-[#e0e4ed] disabled:bg-[#eef0f4] disabled:text-[#626b7d]";
export const outline = `${control} border border-[#d9deea] bg-white text-[#243363] not-disabled:hover:bg-[#f2f4fa]`;
export const primary = `${control} bg-[#222e65] text-white not-disabled:hover:bg-[#34437e]`;
export const field = "min-h-11 rounded-lg border border-[#d9dde7] bg-white text-sm text-[#233052] placeholder:text-[#626b7d]";
export const muted = "text-[#545e72]";

const paths = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  folder: "M3 19V6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z M3 10h18",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 2",
  xcircle: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M9 9l6 6m0-6-6 6",
  search: "M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  chevron: "m9 18 6-6-6-6",
  down: "m6 9 6 6 6-6",
  back: "m12 19-7-7 7-7m-7 7h15",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6 M8 13h8m-8 4h6",
  user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2",
  building: "M4 21V7l10-4v18m0-12h6v12 M2 21h20 M8 9h2m-2 4h2m-2 4h2m7-4h1m-1 4h1",
  check: "m5 12 4 4L19 6",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 11v5m0-8h.01",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg aria-hidden="true" className="shrink-0" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

const badgeStyles: Record<StatusTone, string> = {
  amber: "bg-[#fcf2df] text-[#754b12]",
  blue: "bg-[#ebedf9] text-[#334278]",
  green: "bg-[#e7f4ed] text-[#205b42]",
  rose: "bg-[#fbeaec] text-[#942c39]",
  gray: "bg-[#eef0f4] text-[#475267]",
};

export function Badge({ children, tone }: { children: ReactNode; tone: StatusTone }) {
  return (
    <span className={`inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs leading-4 font-semibold ${badgeStyles[tone]}`}>
      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const { t } = useAdvisorLanguage();
  const { label, tone } = statusInfo(status);
  return <Badge tone={tone}>{t(...label)}</Badge>;
}

function IconTile({ name }: { name: IconName }) {
  return <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#eef0fa] text-[#293971]"><Icon name={name} size={17} /></span>;
}

export function Metric({ label, value, icon }: { label: string; value: number; icon: IconName }) {
  return (
    <div className={`${card} flex min-h-[132px] flex-col items-start px-4 py-4 sm:px-[19px]`}>
      <span className="mb-2.5"><IconTile name={icon} /></span>
      <dt className={`order-last mt-0.5 text-sm leading-5 ${muted}`}>{label}</dt>
      <dd className="text-[27px] leading-8 font-bold tracking-tight">{value}</dd>
    </div>
  );
}

export function Panel({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return (
    <section className={`${card} min-w-0 p-4 sm:p-5`}>
      <h2 className="mb-4 flex items-center gap-2.5 text-[17px] font-bold tracking-tight"><IconTile name={icon} />{title}</h2>
      {children}
    </section>
  );
}

export function Fields({ values }: { values: [label: string, value: string][] }) {
  return (
    <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
      {values.map(([label, value]) => (
        <div key={label}><dt className={muted}>{label}</dt><dd className="mt-0.5 font-semibold wrap-anywhere">{value}</dd></div>
      ))}
    </dl>
  );
}

export function EmptyState({ icon, title, children, action, error = false }: { icon: IconName; title: string; children: ReactNode; action?: ReactNode; error?: boolean }) {
  return (
    <div role={error ? "alert" : undefined} className="flex flex-col items-center px-3 py-12 text-center">
      <span className="mb-3 grid size-11 place-items-center rounded-xl bg-[#eef0fa] text-[#293971]"><Icon name={icon} size={22} /></span>
      <h2 className="font-semibold">{title}</h2>
      <p className={`mt-1 max-w-md text-sm ${muted}`}>{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
