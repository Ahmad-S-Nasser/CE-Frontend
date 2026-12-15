import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducers } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/producers">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].producers, alternates: { canonical: `/${l}/producers`, languages: { ar: "/ar/producers", en: "/en/producers" } } };
}

export default async function ProducersPage({ params }: PageProps<"/[lang]/producers">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const list = await getProducers(lang);
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <h1 className="text-4xl font-bold">{x.producers}</h1>
      <p className="mt-1 text-ink-muted">{x.producersSub}</p>
      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
        {list.map((p) => (
          <li key={p.slug} className="flex">
            <Link href={`/${lang}/producers/${p.slug}`} className="flex size-full flex-col overflow-hidden rounded-md border border-border shadow-card hover:border-brand-500">
              <div className="flex aspect-video items-center justify-center bg-brand-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.logoUrl ? <img src={p.logoUrl} alt={p.name} className="size-full object-cover" /> : <span className="px-2 text-center text-sm text-ink-muted">{p.name}</span>}
              </div>
              <div className="flex flex-1 flex-col gap-1 p-3"><b>{p.name}</b><span className="mt-auto text-sm text-brand-700">{x.viewProfile} {lang === "ar" ? "←" : "→"}</span></div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
