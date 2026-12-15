import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceListPage from "@/components/PriceListPage";
import { getProducer } from "@/lib/api";
import { isLang } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/producers/[slug]/prices">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = await getProducer(lang, slug);
  return p ? { title: p.name, alternates: { canonical: `/${lang}/producers/${slug}/prices`, languages: { ar: `/ar/producers/${slug}/prices`, en: `/en/producers/${slug}/prices` } } } : {};
}

export default async function ProducerPage({ params }: PageProps<"/[lang]/producers/[slug]/prices">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const p = await getProducer(lang, slug);
  if (!p) notFound();
  return <PriceListPage lang={lang} title={p.name} entity={p.name} logo={p.logoUrl} filter={{ producer: slug }} />;
}
