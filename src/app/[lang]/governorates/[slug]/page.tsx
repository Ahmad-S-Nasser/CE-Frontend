import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceListPage from "@/components/PriceListPage";
import { getGovernorates } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/governorates/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const g = (await getGovernorates(lang)).find((x) => x.slug === slug);
  return g ? { title: `${c[lang].todayIn} ${g.name}`, alternates: { canonical: `/${lang}/governorates/${slug}`, languages: { ar: `/ar/governorates/${slug}`, en: `/en/governorates/${slug}` } } } : {};
}

export default async function GovernoratePage({ params }: PageProps<"/[lang]/governorates/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const g = (await getGovernorates(lang)).find((x) => x.slug === slug);
  if (!g) notFound();
  return <PriceListPage lang={lang} title={`${c[lang].todayIn} ${g.name}`} entity={g.name} filter={{ governorate: slug }} />;
}
