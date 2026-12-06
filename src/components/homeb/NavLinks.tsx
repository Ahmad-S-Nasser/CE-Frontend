"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Main navigation items with the current page marked (aria-current + accent underline). Home B counts as "home". */
export default function NavLinks({ lang, items, store }: { lang: string; items: readonly (readonly [string, string])[]; store?: string }) {
  const path = (usePathname() ?? "").replace(/\/$/, "");
  return (
    <ul className="flex flex-1 flex-wrap gap-1">
      {items.map(([slug, label]) => {
        const href = `/${lang}${slug ? `/${slug}` : ""}`;
        const on = slug === "" ? path === `/${lang}` || path === `/${lang}/home-b` : path === href || path.startsWith(`${href}/`);
        return (
          <li key={slug}>
            <Link href={href} aria-current={on ? "page" : undefined} className={`block border-b-[3px] px-3 py-2.5 text-sm font-semibold ${on ? "border-accent" : "border-transparent hover:border-on-dark/40"}`}>{label}</Link>
          </li>
        );
      })}
      {store && <li className="ms-2 flex items-center"><Link href={`/${lang}#store`} className="inline-flex min-h-9 items-center rounded-(--radius-btn) bg-accent px-4 text-sm font-bold text-ink hover:bg-accent-hover">{store}</Link></li>}
    </ul>
  );
}
