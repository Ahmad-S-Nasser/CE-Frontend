import Image from "next/image";
import Link from "next/link";
import { t, type Lang } from "@/lib/i18n";
import { getBoard } from "@/lib/api";
import TrendChange from "./TrendChange";

export default async function NavBar({ lang }: { lang: Lang }) {
  const d = t[lang];
  const board = await getBoard(lang);
  const other = lang === "ar" ? "en" : "ar";
  return (
    <header>
      {board.items.length > 0 && (
        <div className="bg-brand-900 text-on-dark text-sm">
          <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-1 px-6 py-2">
            {board.items.map((i) => (
              <span key={i.slug} className="flex items-center gap-2">
                {i.name} <b className="num">{i.avg}</b> <TrendChange value={i.change} onDark />
              </span>
            ))}
          </div>
        </div>
      )}
      <nav aria-label="Main" className="bg-brand-100">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-4 px-6 py-3">
          <Link href={`/${lang}`} className="flex items-center gap-3 font-bold text-brand-900">
            <Image src="/assets/logos/cement-egypt-logo.png" alt="" width={60} height={60} className="h-[60px] w-auto" />
            {d.brand}
          </Link>
          <ul className="flex flex-wrap items-center gap-1">
            {d.nav.map(([slug, label]) => (
              <li key={slug}>
                <Link href={`/${lang}${slug ? `/${slug}` : ""}`} className="inline-flex min-h-11 items-center rounded-pill px-4 text-ink hover:bg-brand-300">
                  {label}
                </Link>
              </li>
            ))}
            <li className="ms-2"><Link href={`/${lang}#store`} className="inline-flex min-h-11 items-center rounded-pill bg-accent px-5 font-bold text-ink hover:bg-accent-hover">{d.store}</Link></li>
          </ul>
          <Link href={`/${other}`} hrefLang={other} className="inline-flex min-h-11 items-center rounded-pill border-2 border-border-strong px-4 text-sm">
            {d.lang}
          </Link>
        </div>
      </nav>
    </header>
  );
}
