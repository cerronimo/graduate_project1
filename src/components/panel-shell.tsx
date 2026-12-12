import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile, getRoleHome } from "@/lib/auth/roles";
import { logout } from "@/app/login/actions";

// Rol panellerinin ortak çerçevesi: yetki kontrolü, üst bar ve çıkış butonu.
export default async function PanelShell({
  path,
  title,
  children,
  headerTitle,
  headerActions,
  logoutLabel,
}: {
  path: string;
  title: string;
  children: React.ReactNode;
  headerTitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  logoutLabel?: React.ReactNode;
}) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login");

  // Yetki kontrolü sunucu tarafında yapılır (REQ-008, REQ-054).
  if (getRoleHome(profile) !== path) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 text-slate-900">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <h1 className="text-xl font-bold text-[#0b2f66]">Erişim reddedildi</h1>
          <p className="mt-3 text-sm text-slate-600">
            Rolünüz bu sayfayı görüntülemeye yetkili değil.
          </p>
          <Link
            href="/"
            className="mt-4 block text-sm font-medium text-[#1d6fb8] hover:underline"
          >
            Kendi panelime dön
          </Link>
          <form action={logout} className="mt-4">
            <button
              type="submit"
              className="rounded-lg bg-[#1d6fb8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b2f66]"
            >
              Çıkış Yap
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-[#0b2f66] text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/emu-dau-logo.png"
              alt="Doğu Akdeniz Üniversitesi"
              className="h-10 w-10"
            />
            <div>
              <p className="text-lg font-bold leading-tight">STAMS</p>
              <p className="text-xs text-blue-100">{headerTitle ?? title}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {headerActions}
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium">{profile.fullName ?? profile.email}</p>
              <p className="text-xs text-blue-100">{profile.role}</p>
            </div>
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-white/40 px-3 py-1.5 text-sm font-medium transition hover:bg-white/10"
              >
                {logoutLabel ?? "Çıkış Yap"}
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
