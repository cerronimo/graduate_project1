"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
      <div className="flex flex-col items-center bg-[#0b2f66] px-8 py-8 text-white">
        {logoFailed ? (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/70 text-xl font-bold">
            DAÜ
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src="/emu-dau-logo.png"
            alt="Doğu Akdeniz Üniversitesi"
            className="h-20 w-auto"
            ref={(img) => {
              // Hydration'dan önce yüklenemeyen resim için onError tetiklenmez.
              if (img && img.complete && img.naturalWidth === 0) {
                setLogoFailed(true);
              }
            }}
            onError={() => setLogoFailed(true)}
          />
        )}
        <h1 className="mt-4 text-2xl font-bold tracking-wide">STAMS</h1>
        <p className="mt-1 text-center text-sm text-blue-100">
          Summer Training Automated Management System
        </p>
      </div>

      <form action={formAction} className="space-y-5 px-8 py-8">
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            E-posta
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-[#1d6fb8] focus:ring-2 focus:ring-[#1d6fb8]/30"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Şifre
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-[#1d6fb8] focus:ring-2 focus:ring-[#1d6fb8]/30"
          />
        </div>

        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-[#1d6fb8] px-4 py-2.5 font-semibold text-white transition hover:bg-[#0b2f66] disabled:opacity-60"
        >
          {pending ? "Giriş yapılıyor..." : "Giriş Yap"}
        </button>
      </form>
    </div>
  );
}
