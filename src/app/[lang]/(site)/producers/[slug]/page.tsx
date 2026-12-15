import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RichText from "@/components/RichText";
import { getProducer } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/producers/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const p = await getProducer(lang, slug);
  return p ? { title: p.name, alternates: { canonical: `/${lang}/producers/${slug}`, languages: { ar: `/ar/producers/${slug}`, en: `/en/producers/${slug}` } } } : {};
}

// Company profile: logo, about text, products and where they are sold. Prices live one click away (/producers/[slug]/prices).
export default async function ProducerPage({ params }: PageProps<"/[lang]/producers/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const p = await getProducer(lang, slug);
  if (!p) notFound();
  const x = c[lang];
  const jsonLd = { "@context": "https://schema.org", "@type": "Organization", name: p.name, ...(p.logoUrl ? { logo: p.logoUrl } : {}), inLanguage: lang };
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.logoUrl && <img src={p.logoUrl} alt={p.name} className="h-20 w-32 rounded-sm border border-border bg-surface object-contain p-1" />}
          <h1 className="text-4xl font-bold">{p.name}</h1>
        </div>
        <Link href={`/${lang}/producers/${slug}/prices`} className="inline-flex min-h-11 items-center rounded-md bg-brand-700 px-6 font-semibold text-on-dark hover:bg-brand-900">{x.viewPrices}</Link>
      </div>

      <section className="mt-8">
        <h2 className="text-2xl font-bold">{x.aboutCompany}</h2>
        <div className="mt-3 max-w-prose">{p.about.trim() ? <RichText html={p.about} /> : <p className="text-ink-muted">{x.noAbout}</p>}</div>
      </section>

      {p.products.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">{x.companyProducts}</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {p.products.map((i) => (
              <li key={i.id} className="rounded-md border border-border bg-surface p-4 shadow-card">
                <b>{i.name}</b>
                <div className="mt-1 text-sm text-ink-muted">{i.product}{i.grade ? ` · ${i.grade}` : ""}{i.strength ? ` · ${i.strength}` : ""}</div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.governorates.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">{x.availableIn}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {p.governorates.map((g) => <li key={g.slug}><Link href={`/${lang}/governorates/${g.slug}`} className="inline-flex min-h-11 items-center rounded-pill border border-border-strong px-4 text-sm font-semibold hover:bg-brand-100">{g.name}</Link></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
