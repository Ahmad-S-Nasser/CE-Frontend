import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceListPage from "@/components/PriceListPage";
import { getProduct } from "@/lib/api";
import { isLang } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = await getProduct(lang, slug);
  return p ? { title: p.name, alternates: { canonical: `/${lang}/products/${slug}`, languages: { ar: `/ar/products/${slug}`, en: `/en/products/${slug}` } } } : {};
}

export default async function ProductPage({ params }: PageProps<"/[lang]/products/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const p = await getProduct(lang, slug);
  if (!p) notFound();
  return <PriceListPage lang={lang} title={p.name} entity={p.name} filter={{ product: slug }} />;
}
