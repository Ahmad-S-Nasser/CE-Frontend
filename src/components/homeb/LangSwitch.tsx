"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Switches language on the same page (swaps the /ar or /en prefix). */
export default function LangSwitch({ other, label }: { other: string; label: string }) {
  const path = usePathname() ?? `/${other}`;
  const href = path.replace(/^\/(ar|en)(?=\/|$)/, `/${other}`);
  return <Link href={href} hrefLang={other} className="inline-flex h-9 items-center rounded-(--radius-btn) border border-on-dark/75 px-3.5 text-sm font-semibold hover:bg-on-dark/10">{label}</Link>;
}
