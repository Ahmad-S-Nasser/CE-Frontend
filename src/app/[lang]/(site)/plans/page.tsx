import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlans } from "@/lib/api";
import { c, WHATSAPP } from "@/lib/copy";
import { isLang, t } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/plans">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].plans, alternates: { canonical: `/${l}/plans`, languages: { ar: "/ar/plans", en: "/en/plans" } } };
}

export default async function PlansPage({ params }: PageProps<"/[lang]/plans">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const plans = await getPlans(lang);
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <h1 className="text-4xl font-bold">{x.plans}</h1>
      <p className="mt-1 text-ink-muted">{x.plansSub}</p>
      <ul className="mt-6 grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <li key={p.id} className="flex flex-col rounded-md border border-border p-6 shadow-card">
            <h2 className="text-2xl font-semibold">{p.name}</h2>
            <p className="mt-1 text-ink-muted"><span className="num">{p.days}</span> {x.days}</p>
            <p className="mt-3 text-xl font-bold">{p.price === null ? x.priceTbd : <><span className="num">{p.price.toLocaleString("en-US")}</span> {t[lang].unit.split(" / ")[0]}</>}</p>
            <ul className="my-4 grid flex-1 gap-1 text-sm">{x.features.map((f) => <li key={f}>✓ {f}</li>)}</ul>
            <Link href={`/${lang}/subscribe`} className="inline-flex min-h-11 items-center justify-center rounded-md bg-cta font-semibold text-ink hover:bg-cta-hover">{x.requestPlan}</Link>
          </li>
        ))}
      </ul>
      <section className="mt-10 rounded-md bg-brand-50 p-6">
        <h2 className="text-2xl font-semibold">{x.howPay}</h2>
        <p className="mt-2 max-w-3xl">{x.howPayText}</p>
        <a href={`https://wa.me/${WHATSAPP}`} rel="noopener noreferrer" target="_blank" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.whatsapp}</a>
      </section>
    </div>
  );
}
