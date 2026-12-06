import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Hero, { type Slide } from "@/components/Hero";
import PriceTable from "@/components/PriceTable";
import Sponsored from "@/components/Sponsored";
import { getAds, getBoard, getNews, getPrices, getProducers, getSlides } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang, t } from "@/lib/i18n";
import { plainTitle } from "@/lib/richTitle";

const STORE = [
  ["b1", "أسمنت بوزلاني مقاوم", "Pozzolanic resistant cement"],
  ["b2", "أسمنت بورتلاندي مقاوم", "Sulfate-resistant Portland cement"],
  ["b3", "أسمنت بورتلاندي بوزلاني", "Portland pozzolanic cement"],
  ["b4", "أسمنت بورتلاندي عادي", "Ordinary Portland cement"],
] as const;

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = t[lang], x = c[lang];
  const [board, rows, producers, apiSlides, ads, news] = await Promise.all([
    getBoard(lang), getPrices(lang), getProducers(lang), getSlides(lang), getAds("home"), getNews(lang, undefined, 3),
  ]);

  // Slides (image, eyebrow, headline, text, button) are edited from the admin. Slide 1 always shows the live price board.
  const slides: Slide[] = apiSlides.map((s) => ({ eyebrow: s.eyebrow, title: plainTitle(s.title), text: s.text, cta: s.cta, href: `/${lang}${s.href}`, facts: s.facts, image: s.image }));

  return (
    <>
      {slides.length > 0 && <Hero slides={slides} board={board} lang={lang} updatedLabel={d.updated} prev={d.prev} next={d.next} />}

      {ads.length > 0 && (
        <section className="mx-auto max-w-page px-6 py-10">
          <div className="mb-4 flex items-center gap-3"><h2 className="text-3xl font-bold">{d.sponsorsTitle}</h2><Sponsored label={d.sponsoredSection} /></div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {ads.slice(0, 2).map((a) => (
              <li key={a.id} className="relative aspect-video overflow-hidden rounded-lg bg-brand-900 shadow-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={a.image} alt={a.alt} className="size-full object-cover" />
                <Sponsored label={d.sponsored} className="absolute start-3 top-3" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bg-surface-tint py-12">
        <div className="mx-auto max-w-page px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-bold">{d.todayByGov}</h2>
            <Link href={`/${lang}/prices`} className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{d.allPrices}</Link>
          </div>
          <p className="mb-4 text-sm text-ink-muted">{d.pricesSub} · {d.unit}</p>
          <PriceTable rows={rows.slice(0, 8)} lang={lang} />
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-page px-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-3xl font-bold">{d.producers}</h2>
            <Link href={`/${lang}/producers`} className="text-brand-700 underline">{d.allProducers}</Link>
          </div>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {producers.filter((p) => p.logoUrl).slice(0, 5).map((p) => (
              <li key={p.slug} className="flex">
                <Link href={`/${lang}/producers/${p.slug}`} className="flex size-full flex-col overflow-hidden rounded-md border border-border shadow-card hover:border-brand-500">
                  <div className="aspect-video"><Image unoptimized src={p.logoUrl!} alt={p.name} width={320} height={180} className="size-full object-cover" /></div>
                  <div className="flex flex-1 flex-col gap-1 p-3"><b>{p.name}</b><span className="mt-auto text-sm text-brand-700">{x.producerPrices}</span></div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="store" className="scroll-mt-32 bg-surface-tint py-12">
        <div className="mx-auto max-w-page px-6">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-3xl font-bold">{d.storeTitle}</h2>
            <span className="rounded-pill bg-brand-100 px-3 py-1 text-sm text-brand-900">{x.storeBadge}</span>
          </div>
          <p className="mb-5 text-ink-muted">{x.storeSub}</p>
          <ul className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {STORE.map(([f, ar, en]) => (
              <li key={f} className="flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-card">
                <Image src={`/assets/store/${f}.jpg`} alt={lang === "ar" ? ar : en} width={320} height={288} className="aspect-[1/.9] w-full object-cover" />
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <b className="text-lg">{lang === "ar" ? ar : en}</b>
                  <Link href={`/${lang}/quote`} className="mt-auto inline-flex min-h-11 items-center justify-center rounded-md bg-cta font-semibold text-ink hover:bg-cta-hover">{d.requestDeal}</Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {news.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-page px-6">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-3xl font-bold">{x.news}</h2><Link href={`/${lang}/news`} className="text-brand-700 underline">{x.allNews}</Link></div>
            <ul className="grid gap-6 md:grid-cols-3">
              {news.map((n) => (
                <li key={n.slug} className="flex">
                  <Link href={`/${lang}/news/${n.slug}`} className="flex size-full flex-col overflow-hidden rounded-md border border-border shadow-card hover:border-brand-500">
                    <div className="flex h-40 items-center justify-center bg-brand-100 text-sm text-ink-muted">{n.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={n.image} alt="" className="size-full object-cover" /> : n.category}</div>
                    <div className="flex-1 p-4"><span className="rounded-pill bg-brand-100 px-2 text-xs">{n.category}</span><h3 className="mt-2 text-lg font-semibold">{n.title}</h3><div className="num text-xs text-ink-muted">{n.publishedAt.slice(0, 10)}</div></div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-6">
        <div className="mx-auto max-w-page px-6">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-md border-t-4 border-accent bg-brand-900 p-6 text-on-dark shadow-card">
            <div className="max-w-xl"><h2 className="text-2xl font-bold">{x.memberCta}</h2><p className="mt-2">{x.memberCtaText}</p></div>
            <div className="flex flex-wrap gap-3">
              <Link href={`/${lang}/plans`} className="inline-flex min-h-11 items-center rounded-md bg-accent px-6 font-semibold text-ink hover:bg-accent-hover">{x.seePlans}</Link>
              <Link href={`/${lang}/quote`} className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-6 font-semibold text-ink">{x.quote}</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
