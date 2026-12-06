import Image from "next/image";
import Link from "next/link";
import TrendChange from "@/components/TrendChange";
import { getBoard } from "@/lib/api";
import { b } from "@/lib/copyB";
import { t, type Lang } from "@/lib/i18n";
import "@/app/[lang]/home-b/home-b.css";
import LangSwitch from "./LangSwitch";
import NavLinks from "./NavLinks";

// Sticky header that overlays the hero: a solid navy price strip (always on top) + a translucent, blurred nav bar.
// -mb-[106px] pulls the hero up under it (strip ~34px + bar ~72px).
export default async function HbHeader({ lang, overlay = true }: { lang: Lang; overlay?: boolean }) {
  const d = t[lang], x = b[lang];
  const board = await getBoard(lang);
  const other = lang === "ar" ? "en" : "ar";
  return (
    <header className={`hb sticky top-0 z-[60] ${overlay ? "-mb-[106px]" : ""}`}>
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
      <nav aria-label="Main" className={`border-b border-on-dark/20 shadow-pop ${overlay ? "bg-brand-900/55 backdrop-blur-[16px] backdrop-saturate-[1.3]" : "bg-(--night)"}`}>
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3 text-on-dark">
          <Link href={`/${lang}`} aria-label={d.brand}><Image src="/assets/logos/cement-egypt-logo.png" alt={d.brand} width={60} height={60} className="h-[60px] w-auto brightness-0 invert" /></Link>
          <NavLinks lang={lang} items={d.nav} store={d.store} about={d.about} />
          <div className="flex items-center gap-2.5">
            <LangSwitch other={other} label={d.lang} />
            <a href="https://wa.me/201110007733" rel="noopener noreferrer" target="_blank" className="inline-flex min-h-9 items-center rounded-(--radius-btn) bg-cta px-4 text-sm font-semibold text-ink hover:bg-cta-hover">{x.whatsapp}</a>
            <Link href={`/${lang}/login`} className="inline-flex h-9 items-center rounded-(--radius-btn) border border-on-dark/75 px-3.5 text-sm font-semibold hover:bg-on-dark/10">{x.login}</Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
