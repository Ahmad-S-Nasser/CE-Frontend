import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LeadForm from "@/components/LeadForm";
import { getPlans } from "@/lib/api";
import { c } from "@/lib/copy";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/subscribe">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: cm[l].subTitle, alternates: { canonical: `/${l}/subscribe`, languages: { ar: "/ar/subscribe", en: "/en/subscribe" } } };
}

export default async function SubscribePage({ params }: PageProps<"/[lang]/subscribe">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = cm[lang], b = c[lang];
  const plans = await getPlans(lang);
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="text-4xl font-bold">{x.subTitle}</h1><p className="mt-2 text-ink-muted">{x.subIntro}</p>
      <div className="mt-6 rounded-md border border-border p-6 shadow-card">
        <LeadForm kind="subscription" submitLabel={x.send} okText={x.sent} failText={x.failed} requiredText={x.required}
          fields={[
            { name: "name", label: b.name, required: true }, { name: "phone", label: b.phone, type: "tel", required: true },
            { name: "email", label: b.email, type: "email" }, { name: "company", label: b.company },
            { name: "planId", label: x.plan, type: "select", options: plans.map((p) => ({ value: p.id, label: p.name })) },
            { name: "message", label: b.message, type: "textarea" },
          ]} />
      </div>
    </div>
  );
}
