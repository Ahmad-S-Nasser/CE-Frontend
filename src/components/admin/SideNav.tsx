"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export type NavGroup = { title?: string; items: { href: string; label: string }[] };
const KEY = "ce_admin_nav_closed";

/** Sidebar with collapsible titled groups. Closed groups are remembered in this browser; the group holding the current page is always shown open. */
export default function SideNav({ groups }: { groups: NavGroup[] }) {
  const path = usePathname();
  const [closed, setClosed] = useState<string[]>([]);
  useEffect(() => {
    try { setClosed(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { /* ignore */ }
  }, []);
  const toggle = (t: string) => {
    const next = closed.includes(t) ? closed.filter((x) => x !== t) : [...closed, t];
    setClosed(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const active = (href: string) => path === href || (href !== "/admin" && path.startsWith(href + "/"));

  return (
    <nav aria-label="القائمة" className="grid gap-4">
      {groups.map((g, i) => {
        if (!g.title) return <div key={i}>{g.items.map((it) => <Item key={it.href} {...it} on={active(it.href)} />)}</div>;
        const holdsCurrent = g.items.some((it) => active(it.href));
        const open = holdsCurrent || !closed.includes(g.title);
        return (
          <div key={i}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => toggle(g.title!)}
              className="mb-1 flex w-full items-center justify-between rounded-sm px-3 py-1 text-xs text-brand-300 hover:text-on-dark"
            >
              <span>{g.title}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`size-4 transition-transform ${open ? "" : "rotate-90 rtl:-rotate-90"}`}>
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {open && g.items.map((it) => <Item key={it.href} {...it} on={active(it.href)} />)}
          </div>
        );
      })}
    </nav>
  );
}

function Item({ href, label, on }: { href: string; label: string; on: boolean }) {
  return <Link href={href} aria-current={on ? "page" : undefined} className={`block rounded-sm px-3 py-2 text-sm hover:bg-brand-700 ${on ? "bg-brand-700 font-semibold" : ""}`}>{label}</Link>;
}
