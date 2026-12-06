import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import HbHeader from "@/components/homeb/HbHeader";
import HeroB, { type SlideB } from "@/components/homeb/HeroB";
import NewsletterForm from "@/components/homeb/NewsletterForm";
import PriceBoard from "@/components/homeb/PriceBoard";
import Footer from "@/components/Footer";
import Sponsored from "@/components/Sponsored";
import { getAds, getBoard, getNews, getPrices, getProducers, getProducts, getSlides } from "@/lib/api";
import { b } from "@/lib/copyB";
import { isLang, t } from "@/lib/i18n";
import "./home-b.css";

// Candidate design (owner decides between the main home and Home B): not indexed, canonical points at the main home.
export async function generateMetadata({ params }: PageProps<"/[lang]/home-b">): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "en" ? "Home (B)" : "الرئيسية (B)", robots: { index: false, follow: true }, alternates: { canonical: `/${lang}` } };
}

const STORE = [
  ["b1", "أسمنت بوزلاني مقاوم", "Pozzolanic resistant cement"],
  ["b2", "أسمنت بورتلاندي مقاوم", "Sulfate-resistant Portland cement"],
  ["b3", "أسمنت بورتلاندي بوزلاني", "Portland pozzolanic cement"],
  ["b4", "أسمنت بورتلاندي عادي", "Ordinary Portland cement"],
] as const;

/** Section heading: light weight with one bold word, as in the export. */
function H2({ parts, className = "" }: { parts: readonly [string, string?]; className?: string }) {
  return <h2 className={`text-3xl leading-[1.4] font-light md:text-[38px] md:leading-[54px] ${className}`}>{parts[0]}{parts[1] && <> <b className="font-bold">{parts[1]}</b></>}</h2>;
}
const outlineLink = "inline-flex h-11 items-center justify-center rounded-(--radius-btn) border border-brand-700 px-5 text-sm font-semibold text-brand-700 hover:bg-brand-50";
const rep = <T,>(a: T[], min: number) => (a.length === 0 ? [] : Array.from({ length: Math.ceil(min / a.length) }, () => a).flat());

export default async function HomeB({ params }: PageProps<"/[lang]/home-b">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t[lang], x = b[lang];
  const [board, rows, products, producers, apiSlides, ads, news] = await Promise.all([
    getBoard(lang), getPrices(lang), getProducts(lang), getProducers(lang), getSlides(lang), getAds("home"), getNews(lang, undefined, 3),
  ]);
  const slides: SlideB[] = apiSlides.map((s) => ({ eyebrow: s.eyebrow, title: s.title, text: s.text, cta: s.cta, href: `/${lang}${s.href}`, facts: s.facts, image: s.image }));
  const logos = rep(producers.filter((p) => p.logoUrl), 8);
  const marqueeAds = rep(ads, 6);

  return (
    <div className="hb bg-surface">
      <HbHeader lang={lang} />
      {slides.length > 0 && <HeroB slides={slides} board={board} lang={lang} labels={{ prev: d.prev, next: d.next, plans: x.plansCta, unit: x.unit, noChange: x.noChange }} />}

      {/* Paid ads: two banners, always labelled, never inside a price table */}
      {ads.length > 0 && (
        <section className="py-[72px]"><div className="mx-auto max-w-page px-6">
          <div className="mb-7 flex flex-wrap items-end gap-4"><H2 parts={x.advertisers as unknown as [string, string]} /><Sponsored label={x.sponsoredSection} /></div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {ads.slice(0, 2).map((a) => (
              <li key={a.id} className="relative aspect-video overflow-hidden rounded-(--radius-btn) border border-border bg-brand-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.image} alt={a.alt} className="size-full object-cover" />
                <Sponsored label={x.sponsored} className="absolute start-2.5 top-2.5" />
              </li>))}
          </ul>
        </div></section>
      )}
      <hr className="border-0 border-t-[3px] border-accent" />

      <section className="bg-surface-tint py-[72px]"><div className="mx-auto max-w-page px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><H2 parts={x.pricesTitle as unknown as [string, string]} /><Link href={`/${lang}/prices`} className={outlineLink}>{x.allPrices}</Link></div>
        <PriceBoard rows={rows} products={products} lang={lang} updated={board.updated} labels={{ all: x.allProducts, lastUpdated: x.lastUpdated, unit: d.unit, empty: x.noRows }} />
      </div></section>

      {marqueeAds.length > 0 && (
        <section className="py-[72px]">
          <div className="mx-auto max-w-page px-6"><div className="mb-7"><H2 parts={[x.sponsors]} /></div></div>
          <div className="hb-mq"><div className="hb-mqt">
            {[...marqueeAds, ...marqueeAds].map((a, k) => (
              <div key={k} aria-hidden={k >= marqueeAds.length} className="relative mx-3 aspect-video w-[380px] flex-none overflow-hidden rounded-(--radius-btn) border border-border bg-brand-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.image} alt={k < marqueeAds.length ? a.alt : ""} className="size-full object-cover" />
                <Sponsored label={x.sponsored} className="absolute start-2.5 top-2.5" />
              </div>))}
          </div></div>
        </section>
      )}

      <section className="bg-surface-tint py-[72px]"><div className="mx-auto max-w-page px-6">
        <div className="mb-7"><H2 parts={x.numbers as unknown as [string, string]} /></div>
        <dl className="grid grid-cols-2 text-center lg:grid-cols-4">
          {x.nums.map(([n, l], k) => (
            <div key={l} className={`px-4 py-2 ${k > 0 ? "lg:border-s lg:border-border" : ""}`}>
              <dt className="num text-5xl leading-[72px] font-light text-brand-900 md:text-[60px]">{n}</dt>
              <dd className="text-[15px] leading-6 text-ink-muted">{l}</dd>
            </div>))}
        </dl>
        <p className="mt-5 text-center text-xs text-ink-muted">{x.numsNote}</p>
      </div></section>

      {news.length > 0 && (
        <section className="py-[72px]"><div className="mx-auto max-w-page px-6">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><H2 parts={x.newsTitle as unknown as [string, string]} /><Link href={`/${lang}/news`} className={outlineLink}>{x.allNews}</Link></div>
          <ul className="grid gap-6 md:grid-cols-3">
            {news.map((n, k) => (
              <li key={n.slug}><article className="grid h-full content-start overflow-hidden rounded-md bg-brand-900 text-on-dark shadow-card">
                <div className="h-[170px] overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={n.image ?? `/assets/hero/hero-${k + 1}.jpg`} alt="" className="size-full object-cover grayscale-[.35]" /></div>
                <div className="grid justify-items-start gap-2 px-5 pt-4 pb-5">
                  <span className="inline-block rounded-pill bg-accent px-2.5 py-0.5 text-xs leading-5 font-bold text-ink">{n.category}</span>
                  <h3 className="text-lg leading-7 font-bold">{n.title}</h3>
                  <span className="num text-xs leading-5 text-brand-300">{n.publishedAt.slice(0, 10)}</span>
                  <Link href={`/${lang}/news/${n.slug}`} className="text-sm font-bold text-accent hover:underline">{x.readMore}</Link>
                </div>
              </article></li>))}
          </ul>
        </div></section>
      )}

      {logos.length > 0 && (
        <section className="bg-surface-tint py-[72px]">
          <div className="mx-auto max-w-page px-6"><div className="mb-7 flex flex-wrap items-end justify-between gap-4"><H2 parts={[x.companies]} /><Link href={`/${lang}/producers`} className={outlineLink}>{x.allProducers}</Link></div></div>
          <div className="hb-mq"><div className="hb-mqt rev">
            {[...logos, ...logos].map((p, k) => (
              <Link key={k} href={`/${lang}/producers/${p.slug}`} aria-hidden={k >= logos.length} tabIndex={k >= logos.length ? -1 : undefined} className="group mx-3 block w-[250px] flex-none">
                <div className="aspect-video overflow-hidden rounded-(--radius-btn) border border-border bg-surface">
                  <Image unoptimized src={p.logoUrl!} alt={k < logos.length ? p.name : ""} width={250} height={140} className="size-full object-cover opacity-85 grayscale contrast-105 transition-[filter,opacity] duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0" />
                </div>
              </Link>))}
          </div></div>
        </section>
      )}

      <section id="store" className="scroll-mt-40 py-[72px]"><div className="mx-auto max-w-page px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><H2 parts={[x.store]} /><p className="mt-1 text-ink-muted">{x.storeSub}</p></div>
          <span className="rounded-pill bg-brand-100 px-3 py-1 text-sm text-brand-900">{x.soon}</span>
        </div>
        <ul className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {STORE.map(([f, ar, en]) => (
            <li key={f} className="flex"><article className="flex w-full flex-col overflow-hidden rounded-(--radius-btn) border border-border bg-surface">
              <Image src={`/assets/store/${f}.jpg`} alt={lang === "ar" ? ar : en} width={320} height={288} className="aspect-[1/.9] w-full bg-neutral-100 object-cover" />
              <div className="flex flex-1 flex-col gap-3 px-5 pt-4 pb-5">
                <div><div className="text-xs text-ink-muted">{x.product}</div><div className="text-xl leading-[30px] font-semibold">{lang === "ar" ? ar : en}</div></div>
                <Link href={`/${lang}/quote`} className="mt-auto inline-flex min-h-11 items-center justify-center rounded-(--radius-btn) bg-cta font-semibold text-ink hover:bg-cta-hover">{x.requestDeal}</Link>
              </div>
            </article></li>))}
        </ul>
      </div></section>

      {/* Testimonial: placeholder until a real quote with consent exists */}
      <section className="relative min-h-[440px] overflow-hidden bg-brand-900 text-on-dark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/hero/hero-3.jpg" alt="" className="absolute inset-0 size-full object-cover grayscale-[.9] contrast-[.85] brightness-[1.15]" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/90 to-brand-900/95" />
        <div className="relative z-[2] mx-auto grid max-w-[900px] items-start gap-6 px-6 pt-24 pb-[120px] md:grid-cols-[120px_1fr]">
          <div aria-hidden className="text-[130px] leading-[100px] font-bold">”</div>
          <figure><blockquote className="text-2xl leading-10 font-light md:text-[26px] md:leading-[44px]">{x.quote}</blockquote>
            <figcaption className="mt-5 text-sm leading-[22px] text-brand-100"><b>{x.quoteWho[0]}</b><br />{x.quoteWho[1]}</figcaption></figure>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-7 z-[3] flex justify-center gap-2"><span className="h-2.5 w-7 rounded-pill bg-accent" /><span className="size-2.5 rounded-pill bg-on-dark/55" /><span className="size-2.5 rounded-pill bg-on-dark/55" /></div>
      </section>

      <section className="py-[72px]"><div className="mx-auto max-w-page px-6">
        <div className="grid items-center gap-12 rounded-(--radius-btn) border border-border border-t-4 border-t-accent bg-surface p-6 md:grid-cols-2 md:p-10">
          <div>
            <H2 parts={x.nlTitle as unknown as [string, string]} />
            <p className="mt-3 mb-5 text-ink-muted">{x.nlText}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href={`/${lang}/plans`} className="inline-flex min-h-11 items-center rounded-(--radius-btn) bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.plansCta} <span aria-hidden className="ms-2 rtl:-scale-x-100">→</span></Link>
              <Link href={`/${lang}/quote`} className={outlineLink}>{x.requestQuote}</Link>
            </div>
          </div>
          <NewsletterForm topics={x.topics as unknown as string[][]} labels={{ name: x.name, email: x.email, subscribe: x.subscribe, ok: x.nlOk, fail: x.nlFail, required: x.nlRequired }} />
        </div>
      </div></section>

      <Footer lang={lang} />
    </div>
  );
}
