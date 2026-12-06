"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Main navigation items with the current page marked (aria-current + accent underline). Home B counts as "home". */
export default function NavLinks({ lang, items, store, about }: { lang: string; items: readonly (readonly [string, string])[]; store?: string; about?: { label: string; items: readonly (readonly [string, string])[] } }) {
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
      {about && <AboutMenu lang={lang} about={about} path={path} />}
      {store && <li className="ms-2 flex items-center"><Link href={`/${lang}#store`} className="inline-flex min-h-9 items-center rounded-(--radius-btn) bg-accent px-4 text-sm font-bold text-ink hover:bg-accent-hover">{store}</Link></li>}
    </ul>
  );
}

/** "أسمنت مصر" dropdown: about / vision / disclaimer. Disclosure pattern: button + list, Escape and outside click close it. */
function AboutMenu({ lang, about, path }: { lang: string; about: { label: string; items: readonly (readonly [string, string])[] }; path: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  const here = about.items.some(([s]) => path === `/${lang}/${s}`);
  return (
    <li ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(!open)}
        className={`flex items-center gap-1 border-b-[3px] px-3 py-2.5 text-sm font-semibold ${here ? "border-accent" : "border-transparent hover:border-on-dark/40"}`}>
        {about.label}
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="absolute start-0 top-full z-10 mt-px min-w-48 rounded-b-md border border-on-dark/20 bg-(--night) py-1 shadow-pop">
          {about.items.map(([slug, label]) => (
            <li key={slug}><Link href={`/${lang}/${slug}`} onClick={() => setOpen(false)} aria-current={path === `/${lang}/${slug}` ? "page" : undefined} className="block px-4 py-2.5 text-sm hover:bg-on-dark/10 aria-[current=page]:font-bold">{label}</Link></li>
          ))}
        </ul>
      )}
    </li>
  );
}
