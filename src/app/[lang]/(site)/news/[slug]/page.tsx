import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";
import RichText from "@/components/RichText";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/news/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const a = await getArticle(lang, slug);
  return a ? { title: a.title, description: a.body.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160) || undefined, alternates: { canonical: `/${lang}/news/${slug}`, languages: { ar: `/ar/news/${slug}`, en: `/en/news/${slug}` } } } : {};
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/news/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const a = await getArticle(lang, slug);
  if (!a) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "NewsArticle", headline: a.title, datePublished: a.publishedAt, inLanguage: lang, publisher: { "@type": "Organization", name: "Cement Egypt" } };
  return (
    <article className="mx-auto max-w-3xl px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link href={`/${lang}/news`} className="text-brand-700 underline">{c[lang].allNews}</Link>
      <div className="mt-4"><span className="rounded-pill bg-brand-100 px-3 py-1 text-sm">{a.category}</span></div>
      <h1 className="mt-3 text-4xl font-bold">{a.title}</h1>
      <div className="num mt-1 text-sm text-ink-muted">{a.publishedAt.slice(0, 10)}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {a.image && <img src={a.image} alt="" className="mt-6 w-full rounded-md" />}
      <RichText html={a.body} className="mt-6 text-lg leading-8" />
    </article>
  );
}
