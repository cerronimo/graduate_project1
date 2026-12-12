import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, getRoleHome } from "@/lib/auth/roles";
import { logout } from "@/app/login/actions";

export default async function Home() {
  // Giriş sonrası kullanıcıyı rolünün paneline yönlendir.
  const home = getRoleHome(await getCurrentProfile());
  if (home) redirect(home);

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("id")
    .limit(1);

  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold">STAMS</h1>

        <p className="mt-4">
          {error
            ? `Bağlantı hatası: ${error.message}`
            : "Supabase bağlantısı başarılı!"}
        </p>

        <p className="mt-2 text-sm text-gray-500">
          Bulunan kayıt: {data?.length ?? 0}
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