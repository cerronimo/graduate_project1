import { redirect } from "next/navigation";
import { getCurrentProfile, getRoleHome } from "@/lib/auth/roles";
import { logout } from "@/app/login/actions";

export default async function Home() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const home = getRoleHome(profile);
  if (home) redirect(home);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-blue-900">STAMS</h1>
        <p className="mt-4 text-sm text-gray-600">
          Hesabınız için portal rolü bulunamadı. Yöneticiyle iletişime geçin.
        </p>
        <form action={logout} className="mt-6">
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
