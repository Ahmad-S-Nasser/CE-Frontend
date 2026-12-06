import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceTable from "@/components/PriceTable";
import { getGovernorates, getPrices } from "@/lib/api";
import { isLang, t } from "@/lib/i18n";

// Prices depend on searchParams (governorate filter): render on request, server-side, so the HTML is indexable.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/prices">): Promise<Metadata> {
  const { lang } = await params;
  const d = t[isLang(lang) ? lang : "ar"];
  return { title: d.pricesTitle, description: d.pricesSub, alternates: { canonical: `/${lang}/prices`, languages: { ar: "/ar/prices", en: "/en/prices" } } };
}

export default async function PricesPage({ params, searchParams }: PageProps<"/[lang]/prices">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const sp = await searchParams;
  const gov = typeof sp.governorate === "string" ? sp.governorate : undefined;
  const d = t[lang];
  const [rows, govs] = await Promise.all([getPrices(lang, { governorate: gov }), getGovernorates(lang)]);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Dataset", name: d.pricesTitle, description: d.pricesSub,
    inLanguage: lang, publisher: { "@type": "Organization", name: "Cement Egypt" },
  };
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-4xl font-bold">{d.pricesTitle}</h1>
      <p className="mt-1 text-ink-muted">{d.pricesSub} · {d.unit}</p>
      <nav aria-label={d.govFilter} className="my-6 flex flex-wrap gap-2">
        {[{ slug: "", name: d.allGov }, ...govs].map((g) => {
          const active = (gov ?? "") === g.slug;
          return (
            <Link key={g.slug} href={g.slug ? `/${lang}/prices?governorate=${g.slug}` : `/${lang}/prices`} aria-current={active}
              className={`inline-flex min-h-11 items-center rounded-pill px-4 ${active ? "bg-brand-700 text-on-dark" : "bg-brand-100 hover:bg-brand-300"}`}>
              {g.name}
            </Link>
          );
        })}
      </nav>
      <PriceTable rows={rows} lang={lang} />
    </div>
  );
}
