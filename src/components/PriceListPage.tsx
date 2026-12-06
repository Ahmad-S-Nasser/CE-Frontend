import PriceTable from "./PriceTable";
import { getPrices, type Named } from "@/lib/api";
import { c } from "@/lib/copy";
import { t, type Lang } from "@/lib/i18n";

// Shared body of the governorate / product / producer detail pages: heading + server-rendered price table.
export default async function PriceListPage({ lang, title, filter, entity, logo }: {
  lang: Lang; title: string; filter: { product?: string; governorate?: string; producer?: string }; entity: string; logo?: string | null;
}) {
  const rows = await getPrices(lang, filter);
  const d = t[lang];
  const jsonLd = { "@context": "https://schema.org", "@type": "Dataset", name: title, description: d.pricesSub, inLanguage: lang, publisher: { "@type": "Organization", name: "Cement Egypt" } };
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logo && <img src={logo} alt={entity} className="h-16 w-28 rounded-sm border border-border object-cover" />}
        <div><h1 className="text-4xl font-bold">{title}</h1><p className="mt-1 text-ink-muted">{d.pricesSub} · {d.unit}</p></div>
      </div>
      <div className="mt-6">
        {rows.length ? <PriceTable rows={rows} lang={lang} /> : <p className="rounded-md bg-neutral-100 p-4 text-ink-muted">{c[lang].noPrices}</p>}
      </div>
    </div>
  );
}
export type { Named };
