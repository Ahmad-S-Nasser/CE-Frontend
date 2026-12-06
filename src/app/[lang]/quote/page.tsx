import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LeadForm from "@/components/LeadForm";
import { getGovernorates, getProducts } from "@/lib/api";
import { c, WHATSAPP } from "@/lib/copy";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/quote">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].quote, alternates: { canonical: `/${l}/quote`, languages: { ar: "/ar/quote", en: "/en/quote" } } };
}

export default async function QuotePage({ params }: PageProps<"/[lang]/quote">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const [products, govs] = await Promise.all([getProducts(lang), getGovernorates(lang)]);
  return (
    <div className="mx-auto grid max-w-page gap-10 px-6 py-10 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-4xl font-bold">{x.quote}</h1>
        <p className="mt-1 mb-6 text-ink-muted">{x.quoteSub}</p>
        <LeadForm kind="quote" submitLabel={x.sendQuote} okText={x.sent} failText={x.failed} requiredText={x.required}
          fields={[
            { name: "name", label: x.name, required: true },
            { name: "company", label: x.company },
            { name: "phone", label: x.phone, type: "tel", required: true },
            { name: "email", label: x.email, type: "email" },
            { name: "product", label: x.product, type: "select", options: products.map((p) => ({ value: p.name, label: p.name })) },
            { name: "governorate", label: x.governorate, type: "select", options: govs.map((g) => ({ value: g.name, label: g.name })) },
            { name: "quantity", label: x.quantity },
            { name: "notes", label: x.notes, type: "textarea" },
          ]} />
      </div>
      <aside className="h-fit rounded-md border border-border p-6 shadow-card">
        <h2 className="text-xl font-semibold">{x.orDirect}</h2>
        <p className="num mt-2">01110007733</p>
        <p dir="ltr" className="text-start">Info@cementegypt.com</p>
        <a href={`https://wa.me/${WHATSAPP}`} rel="noopener noreferrer" target="_blank" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.whatsapp}</a>
      </aside>
    </div>
  );
}
