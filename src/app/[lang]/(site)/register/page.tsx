import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RegisterForm from "@/components/member/RegisterForm";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/register">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: cm[l].registerTitle, robots: { index: false } };
}

export default async function RegisterPage({ params }: PageProps<"/[lang]/register">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <div className="mx-auto max-w-lg px-6 py-10">
      <section className="rounded-md border border-border p-6 shadow-card"><h1 className="text-2xl font-bold">{cm[lang].registerTitle}</h1><RegisterForm lang={lang} /></section>
    </div>
  );
}
