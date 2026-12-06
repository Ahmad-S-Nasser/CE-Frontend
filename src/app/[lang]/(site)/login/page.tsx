import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].login, robots: { index: false } };
}

// UI only for now: member auth (server-enforced sessions) is built with the member side, after the owner confirms scope.
export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
  return (
    <div className="mx-auto grid max-w-3xl gap-8 px-6 py-10 md:grid-cols-2">
      <section className="rounded-md border border-border p-6 shadow-card">
        <h1 className="text-2xl font-bold">{x.login}</h1>
        <p role="status" className="mt-2 rounded-sm bg-warning-tint p-2 text-sm text-warning">{x.loginSoon}</p>
        <form className="mt-4 grid gap-4" aria-disabled>
          <label className="grid gap-1 text-sm font-semibold">{x.email}<input type="email" dir="ltr" disabled className={input} /></label>
          <label className="grid gap-1 text-sm font-semibold">{x.password}<input type="password" dir="ltr" disabled className={input} /></label>
          <button type="button" disabled className="min-h-11 rounded-md bg-cta font-semibold text-ink opacity-60">{x.signIn}</button>
          <span className="text-sm text-brand-700 underline">{x.forgot}</span>
        </form>
      </section>
      <section className="rounded-md border border-border bg-brand-50 p-6">
        <h2 className="text-2xl font-bold">{x.newAccount}</h2>
        <p className="mt-2">{x.newAccountText}</p>
        <button type="button" disabled className="mt-4 min-h-11 rounded-md bg-brand-100 px-5 font-semibold opacity-60">{x.createAccount}</button>
      </section>
    </div>
  );
}
