"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";

export default function AccountTabs({ lang }: { lang: Lang }) {
  const x = cm[lang], path = usePathname();
  const tabs = [["", x.overview], ["/compare", x.compare], ["/analytics", x.analytics], ["/map", x.map], ["/alerts", x.alerts], ["/reports", x.reports], ["/subscription", x.subscription]];
  return (
    <nav aria-label={x.area} className="flex gap-1 overflow-x-auto border-b border-border">
      {tabs.map(([p, l]) => { const href = `/${lang}/account${p}`; const on = path === href; return <Link key={p} href={href} aria-current={on ? "page" : undefined} className={`whitespace-nowrap px-4 py-3 text-sm font-semibold ${on ? "border-b-4 border-brand-700 text-brand-700" : "text-ink-muted hover:text-ink"}`}>{l}</Link>; })}
    </nav>
  );
}
