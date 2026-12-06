import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNews, getNewsCategories } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang, t } from "@/lib/i18n";

export const instant = false; // category filter via searchParams

export async function generateMetadata({ params }: PageProps<"/[lang]/news">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: t[l].nav[2][1], alternates: { canonical: `/${l}/news`, languages: { ar: "/ar/news", en: "/en/news" } } };
}

export default async function NewsPage({ params, searchParams }: PageProps<"/[lang]/news">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const cat = typeof sp.category === "string" ? sp.category : undefined;
  const x = c[lang];
  const [items, cats] = await Promise.all([getNews(lang, cat, 30), getNewsCategories(lang)]);
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <h1 className="text-4xl font-bold">{t[lang].nav[2][1]}</h1>
      <nav aria-label="categories" className="my-6 flex flex-wrap gap-2">
        {[{ slug: "", name: x.allCategories }, ...cats].map((k) => {
          const active = (cat ?? "") === k.slug;
          return <Link key={k.slug} href={k.slug ? `/${lang}/news?category=${k.slug}` : `/${lang}/news`} aria-current={active} className={`inline-flex min-h-11 items-center rounded-pill px-4 ${active ? "bg-brand-700 text-on-dark" : "bg-brand-100 hover:bg-brand-300"}`}>{k.name}</Link>;
        })}
      </nav>
      <ul className="grid gap-6 md:grid-cols-3">
        {items.map((n) => (
          <li key={n.slug} className="flex">
            <Link href={`/${lang}/news/${n.slug}`} className="flex size-full flex-col overflow-hidden rounded-md border border-border shadow-card hover:border-brand-500">
              <div className="flex h-40 items-center justify-center bg-brand-100 text-sm text-ink-muted">{n.image ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={n.image} alt="" className="size-full object-cover" /> : n.category}</div>
              <div className="flex-1 p-4"><span className="rounded-pill bg-brand-100 px-2 text-xs">{n.category}</span><h2 className="mt-2 text-lg font-semibold">{n.title}</h2><div className="num text-xs text-ink-muted">{n.publishedAt.slice(0, 10)}</div></div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
