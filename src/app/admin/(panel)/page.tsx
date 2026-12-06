import type { Metadata } from "next";
import Link from "next/link";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الرئيسية" };
type Stats = { news: number; products: number; tradeNames: number; jobApplications: number; deals: number; users: number };

export default async function Dashboard() {
  const [me, s] = await Promise.all([adminGet<Me>("/me"), adminGet<Stats>("/stats")]);
  const cards: [string, number][] = [["الأخبار", s.news], ["المنتجات", s.products], ["الأسماء التجارية النشطة", s.tradeNames], ["طلبات التوظيف", s.jobApplications], ["صفقات جديدة", s.deals], ["مستخدمو لوحة التحكم", s.users]];
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">مرحبًا، {me.name}</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{cards.map(([l, n]) => <li key={l} className="rounded-md bg-surface p-5 shadow-card"><div className="text-sm text-ink-muted">{l}</div><div className="num text-3xl font-bold">{n}</div></li>)}</ul>
      <div className="flex flex-wrap gap-3">
        {can(me, "prices") && <Link href="/admin/prices" className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink">تحديث الأسعار</Link>}
        {can(me, "bulkPricing") && <Link href="/admin/prices/bulk" className="inline-flex min-h-11 items-center rounded-md bg-brand-700 px-5 font-semibold text-on-dark">تسعير جماعي</Link>}
        {can(me, "slides") && <Link href="/admin/slides" className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-5 font-semibold">شرائح الصفحة الرئيسية</Link>}
      </div>
    </div>
  );
}
