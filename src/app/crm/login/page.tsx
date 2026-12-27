import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { YidoxLogo } from "@/components/YidoxLogo";
import { LoginForm } from "@/components/crm/LoginForm";

export const metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/crm");

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-ink px-6">
      <div aria-hidden="true" className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-brand-coral/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-brand-indigo/25 blur-3xl" />
      <div aria-hidden="true" className="absolute bottom-10 left-1/3 h-64 w-64 rounded-full bg-brand-teal/15 blur-3xl" />

      <div className="relative w-full max-w-sm">
        <YidoxLogo variant="dark" layout="horizontal" tagline className="mx-auto h-12 w-auto" />
        <div className="mt-10 rounded-3xl bg-brand-surface p-8 shadow-2xl shadow-black/40">
          <h1 className="font-heading text-2xl font-medium">Entrar al CRM</h1>
          <p className="mt-2 text-sm text-brand-muted">Con tu email y tu contraseña. Este dispositivo te recordará durante un año.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
