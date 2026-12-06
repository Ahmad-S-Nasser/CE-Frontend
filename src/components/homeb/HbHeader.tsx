import Image from "next/image";
import Link from "next/link";
import TrendChange from "@/components/TrendChange";
import { getBoard } from "@/lib/api";
import { b } from "@/lib/copyB";
import { t, type Lang } from "@/lib/i18n";

// Sticky header that overlays the hero: a solid navy price strip (always on top) + a translucent, blurred nav bar.
// -mb-[106px] pulls the hero up under it (strip ~34px + bar ~72px).
export default async function HbHeader({ lang }: { lang: Lang }) {
  const d = t[lang], x = b[lang];
  const board = await getBoard(lang);
  const other = lang === "ar" ? "en" : "ar";
  return (
    <header className="sticky top-0 z-[60] -mb-[106px]">
      <div className="border-b border-on-dark/10 bg-(--night) text-on-dark">
        <div className="mx-auto flex max-w-page items-center justify-center gap-7 overflow-x-auto px-6 py-[5px] text-[13px] leading-6 whitespace-nowrap">
          {board.updated && <div className="flex items-center gap-2 text-brand-300"><span aria-hidden className="size-2 rounded-pill bg-cta" /><span>{x.live} <span className="num">{board.updated}</span></span></div>}
          {board.items.map((i) => (
            <div key={i.slug} className="flex items-center gap-2 text-brand-100">
              <span>{i.name}</span><b className="num text-on-dark">{i.avg.toLocaleString("en-US")}</b><TrendChange value={i.change} onDark compact />
            </div>
          ))}
        </div>
      </div>
      <nav aria-label="Main" className="border-b border-on-dark/20 bg-brand-900/55 shadow-pop backdrop-blur-[16px] backdrop-saturate-[1.3]">
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 text-on-dark">
          <Link href={`/${lang}`} aria-label={d.brand}><Image src="/assets/logos/cement-egypt-logo.png" alt={d.brand} width={42} height={42} className="h-[42px] w-auto brightness-0 invert" /></Link>
          <ul className="flex flex-1 flex-wrap gap-1">
            {d.nav.map(([slug, label], i) => (
              <li key={slug}>
                <Link href={`/${lang}${slug ? `/${slug}` : ""}`} aria-current={i === 0 ? "page" : undefined}
                  className={`block border-b-[3px] px-3 py-2.5 text-sm font-semibold ${i === 0 ? "border-accent" : "border-transparent hover:border-on-dark/40"}`}>{label}</Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2.5">
            <Link href={`/${other}/home-b`} hrefLang={other} className="inline-flex h-9 items-center rounded-(--radius-btn) border border-on-dark/75 px-3.5 text-sm font-semibold hover:bg-on-dark/10">{d.lang}</Link>
            <a href="https://wa.me/201110007733" rel="noopener noreferrer" target="_blank" className="inline-flex min-h-9 items-center rounded-(--radius-btn) bg-cta px-4 text-sm font-semibold text-ink hover:bg-cta-hover">{x.whatsapp}</a>
            <Link href={`/${lang}/login`} className="inline-flex h-9 items-center rounded-(--radius-btn) border border-on-dark/75 px-3.5 text-sm font-semibold hover:bg-on-dark/10">{x.login}</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
