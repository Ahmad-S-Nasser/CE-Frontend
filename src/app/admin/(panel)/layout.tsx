import SideNav from "@/components/admin/SideNav";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { API } from "@/lib/api";
import { adminGet, can, COOKIE, type Me } from "@/lib/admin";

type Item = { href: string; label: string; perm: string };
const NAV: { title?: string; items: Item[] }[] = [
  { items: [{ href: "/admin", label: "لوحة التحكم الرئيسية", perm: "dashboardStats" }, { href: "/admin/deals", label: "الصفقات", perm: "deals" }] },
  {
    title: "المنتجات والأسعار",
    items: [
      { href: "/admin/prices", label: "الأسعار", perm: "prices" },
      { href: "/admin/prices/bulk", label: "تسعير جماعي", perm: "bulkPricing" },
      { href: "/admin/products", label: "المنتجات", perm: "products" },
      { href: "/admin/cities", label: "المدن", perm: "cities" },
      { href: "/admin/areas", label: "المناطق الإدارية", perm: "areas" },
      { href: "/admin/company-products", label: "منتجات الشركات", perm: "availability" },
      { href: "/admin/availability", label: "أماكن التوفر", perm: "availability" },
      { href: "/admin/sources", label: "المصادر", perm: "sources" },
    ],
  },
  {
    title: "المحتوى",
    items: [
      { href: "/admin/news", label: "الأخبار", perm: "news" },
      { href: "/admin/news-categories", label: "أقسام الأخبار", perm: "newsCategories" },
      { href: "/admin/producers", label: "المنتجون", perm: "producers" },
      { href: "/admin/producer-categories", label: "فئات المنتجين", perm: "producerCategories" },
      { href: "/admin/partners", label: "شركاء الصناعة", perm: "partners" },
      { href: "/admin/partner-categories", label: "فئات الشركاء", perm: "partnerCategories" },
      { href: "/admin/jobs", label: "الوظائف", perm: "jobs" },
      { href: "/admin/ads", label: "الإعلانات", perm: "ads" },
      { href: "/admin/slides", label: "شرائح الصفحة الرئيسية", perm: "slides" },
      { href: "/admin/pages", label: "الصفحات الثابتة", perm: "pages" },
    ],
  },
  {
    title: "عملاء الموقع",
    items: [
      { href: "/admin/members", label: "الأعضاء والاشتراكات", perm: "siteUsers" },
      { href: "/admin/subscription-requests", label: "طلبات الاشتراك", perm: "subscriptionRequests" },
      { href: "/admin/plans", label: "خطط الاشتراك", perm: "plans" },
    ],
  },
  { items: [{ href: "/admin/reports", label: "التقارير", perm: "reports" }, { href: "/admin/analytics", label: "التحليلات", perm: "analytics" }, { href: "/admin/map", label: "خريطة المصنعين", perm: "map" }] },
  {
    title: "المستخدمون والصلاحيات",
    items: [
      { href: "/admin/users", label: "مستخدمو لوحة التحكم", perm: "dashUsers" },
      { href: "/admin/roles", label: "الأدوار والصلاحيات", perm: "roles" },
      { href: "/admin/audit", label: "سجل النشاط", perm: "audit" },
    ],
  },
];

async function logout() {
  "use server";
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value; // revoke the session on the server, not only in this browser
  if (t) await fetch(`${API}/api/admin/auth/logout`, { method: "POST", cache: "no-store", headers: { authorization: `Bearer ${t}` } }).catch(() => null);
  jar.delete({ name: COOKIE, path: "/admin" });
  redirect("/admin/login");
}

async function Shell({ children }: { children: React.ReactNode }) {
  const me = await adminGet<Me>("/me");
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 bg-brand-900 p-4 text-on-dark">
        <div className="mb-6"><div className="text-lg font-bold">أسمنت مصر</div><div className="text-xs text-brand-300">لوحة التحكم</div></div>
        <SideNav
          groups={NAV
            .map((g) => ({ title: g.title, items: g.items.filter((it) => can(me, it.perm)).map(({ href, label }) => ({ href, label })) })) // what a role can't do is absent, not disabled
            .filter((g) => g.items.length)}
        />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-border bg-surface px-6 py-3">
          <span className="text-sm text-ink-muted">{me.role}</span>
          <form action={logout} className="flex items-center gap-3"><span className="text-sm font-semibold">{me.name}</span><button className="rounded-sm border border-border-strong px-3 py-1 text-sm hover:bg-neutral-100">خروج</button></form>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="p-10 text-ink-muted">جارٍ التحميل…</div>}><Shell>{children}</Shell></Suspense>;
}
