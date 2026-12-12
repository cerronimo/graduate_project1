import type { Metadata } from "next";
import LoginForm from "./login-form";

export const metadata: Metadata = {
  title: "Giriş | STAMS",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#0b2f66] via-[#1d6fb8] to-white px-4 py-10">
      <LoginForm />
    </main>
  );
}
