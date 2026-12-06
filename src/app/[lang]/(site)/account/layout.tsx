import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AccountTabs from "@/components/member/AccountTabs";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";
import { memberGet, type MemberMe } from "@/lib/member";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Shell({ lang, children }: { lang: "ar" | "en"; children: React.ReactNode }) {
  const x = cm[lang];
  const { data: me } = await memberGet<MemberMe>(lang, "/me");
  return (
    <div className="mx-auto grid max-w-page gap-5 px-6 py-8">
      <div><h1 className="text-3xl font-bold">{x.area}</h1><p className="text-ink-muted">{me?.name} · <span dir="ltr">{me?.email}</span></p></div>
      <AccountTabs lang={lang} />
      {children}
    </div>
  );
}

export default async function AccountLayout({ params, children }: LayoutProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <Suspense fallback={<div className="p-10 text-ink-muted">…</div>}><Shell lang={lang}>{children}</Shell></Suspense>;
}
