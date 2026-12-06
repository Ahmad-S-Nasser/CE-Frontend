import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LoginForm from "@/components/member/LoginForm";
import { c } from "@/lib/copy";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/login">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].login, robots: { index: false } };
}

// Anyone can sign up for a free account; the paid subscription is activated by an admin after offline payment.
export default async function LoginPage({ params }: PageProps<"/[lang]/login">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = cm[lang];
  return (
    <div className="mx-auto grid max-w-3xl gap-8 px-6 py-10 md:grid-cols-2">
      <section className="rounded-md border border-border p-6 shadow-card">
        <h1 className="text-2xl font-bold">{x.loginTitle}</h1>
        <LoginForm lang={lang} />
      </section>
      <section className="rounded-md border border-border bg-brand-50 p-6">
        <h2 className="text-2xl font-bold">{x.noAccountTitle}</h2>
        <p className="mt-2">{x.noAccountText}</p>
        <div className="mt-4 flex flex-wrap gap-3"><Link href={`/${lang}/register`} className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.createAccount}</Link><Link href={`/${lang}/subscribe`} className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-5 font-semibold hover:bg-brand-300">{x.requestSub}</Link></div>
      </section>
    </div>
  );
}
