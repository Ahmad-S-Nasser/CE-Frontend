import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { API } from "@/lib/api";
import { headers } from "next/headers";
import { COOKIE } from "@/lib/admin";
import { clientIp } from "@/lib/clientIp";

async function login(form: FormData) {
  "use server";
  const r = await fetch(`${API}/api/admin/auth/login`, {
    method: "POST", headers: { "content-type": "application/json", ...clientIp(await headers()) }, cache: "no-store",
    body: JSON.stringify({ email: String(form.get("email") ?? ""), password: String(form.get("password") ?? "") }),
  });
  if (!r.ok) redirect(`/admin/login?error=${r.status === 429 ? "rate" : "bad"}`);
  const { token } = (await r.json()) as { token: string };
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/admin", maxAge: 4 * 3600 });
  redirect("/admin");
}

async function Error_({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  if (!error) return null;
  return <p role="alert" className="rounded-sm bg-danger-tint p-3 text-sm text-danger">{error === "rate" ? "محاولات كثيرة. حاول لاحقًا." : "البريد الإلكتروني أو كلمة المرور غير صحيحة. بعد 5 محاولات خاطئة يُقفل الحساب 15 دقيقة."}</p>;
}

export default function LoginPage(props: { searchParams: Promise<{ error?: string }> }) {
  const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3";
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form action={login} className="grid w-full max-w-sm gap-4 rounded-md border border-border bg-surface p-8 shadow-card">
        <div><div className="text-sm text-ink-muted">أسمنت مصر</div><h1 className="text-2xl font-bold">لوحة التحكم الإدارية</h1><p className="text-sm text-ink-muted">أدخل بياناتك للوصول إلى لوحة التحكم</p></div>
        <Suspense><Error_ searchParams={props.searchParams} /></Suspense>
        <label className="grid gap-1 text-sm font-semibold">البريد الإلكتروني<input name="email" type="email" dir="ltr" required autoComplete="username" placeholder="name@example.com" className={input} /></label>
        <label className="grid gap-1 text-sm font-semibold">كلمة المرور<input name="password" type="password" dir="ltr" required autoComplete="current-password" className={input} /></label>
        <button className="min-h-11 rounded-md bg-brand-700 font-semibold text-on-dark hover:bg-brand-900">تسجيل الدخول</button>
      </form>
    </main>
  );
}
