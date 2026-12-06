import Link from "next/link";
import type { NewsItem } from "@/lib/api";

/** News card used on the home page and the news page (same navy style). The photo falls back to a hero image when an article has none. */
export default function NewsCard({ n, lang, readMore, index = 0 }: { n: NewsItem; lang: string; readMore: string; index?: number }) {
  return (
    <article className="grid h-full content-start overflow-hidden rounded-md bg-brand-900 text-on-dark shadow-card">
      <div className="h-[170px] overflow-hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={n.image ?? `/assets/hero/hero-${(index % 3) + 1}.jpg`} alt="" className="size-full object-cover grayscale-[.35]" /></div>
      <div className="grid justify-items-start gap-2 px-5 pt-4 pb-5">
        <span className="inline-block rounded-pill bg-accent px-2.5 py-0.5 text-xs leading-5 font-bold text-ink">{n.category}</span>
        <h3 className="text-lg leading-7 font-bold">{n.title}</h3>
        <span className="num text-xs leading-5 text-brand-300">{n.publishedAt.slice(0, 10)}</span>
        <Link href={`/${lang}/news/${n.slug}`} className="text-sm font-bold text-accent hover:underline">{readMore}</Link>
      </div>
    </article>
  );
}
