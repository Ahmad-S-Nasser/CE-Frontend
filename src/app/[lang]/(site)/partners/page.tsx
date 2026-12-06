import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPartners } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/partners">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].partners, alternates: { canonical: `/${l}/partners`, languages: { ar: "/ar/partners", en: "/en/partners" } } };
}

export default async function PartnersPage({ params }: PageProps<"/[lang]/partners">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const list = await getPartners(lang);
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <h1 className="text-4xl font-bold">{x.partners}</h1>
      <p className="mt-1 text-ink-muted">{x.partnersSub}</p>
      <ul className="mt-6 grid grid-cols-2 gap-5 md:grid-cols-4">
        {list.map((p) => (
          <li key={p.slug} className="flex flex-col overflow-hidden rounded-md border border-border bg-surface shadow-card">
            <div className="flex aspect-video items-center justify-center bg-brand-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.logo ? <img src={p.logo} alt={p.name} className="size-full object-cover" /> : null}
            </div>
            <div className="flex-1 p-3 font-semibold">{p.url ? <a href={p.url} rel="noopener noreferrer" target="_blank" className="text-brand-700 underline">{p.name}</a> : p.name}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
