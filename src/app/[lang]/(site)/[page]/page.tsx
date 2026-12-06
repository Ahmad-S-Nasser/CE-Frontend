import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPage } from "@/lib/api";
import { isLang } from "@/lib/i18n";
import RichText from "@/components/RichText";

// CMS-managed static pages (about, vision, disclaimer). Anything else under /[lang]/x is a 404.
const SLUGS = ["about", "vision", "disclaimer"];

export function generateStaticParams() {
  return ["ar", "en"].flatMap((lang) => SLUGS.map((page) => ({ lang, page })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/[page]">): Promise<Metadata> {
  const { lang, page } = await params;
  if (!isLang(lang) || !SLUGS.includes(page)) return {};
  const p = await getPage(lang, page);
  return p ? { title: p.title, alternates: { canonical: `/${lang}/${page}`, languages: { ar: `/ar/${page}`, en: `/en/${page}` } } } : {};
}

export default async function StaticPage({ params }: PageProps<"/[lang]/[page]">) {
  const { lang, page } = await params;
  if (!isLang(lang) || !SLUGS.includes(page)) notFound();
  const p = await getPage(lang, page);
  if (!p) notFound();
  return (
    <article className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-4xl font-bold">{p.title}</h1>
      <RichText html={p.body} className="mt-6 text-lg leading-8" />
    </article>
  );
}
