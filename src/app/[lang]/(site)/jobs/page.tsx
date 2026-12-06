import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LeadForm from "@/components/LeadForm";
import { getJobs } from "@/lib/api";
import { c } from "@/lib/copy";
import { isLang } from "@/lib/i18n";
import RichText from "@/components/RichText";

export async function generateMetadata({ params }: PageProps<"/[lang]/jobs">): Promise<Metadata> {
  const { lang } = await params;
  const l = isLang(lang) ? lang : "ar";
  return { title: c[l].jobs, alternates: { canonical: `/${l}/jobs`, languages: { ar: "/ar/jobs", en: "/en/jobs" } } };
}

export default async function JobsPage({ params }: PageProps<"/[lang]/jobs">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = c[lang];
  const jobs = await getJobs(lang);
  return (
    <div className="mx-auto max-w-page px-6 py-10">
      <h1 className="text-4xl font-bold">{x.jobs}</h1>
      {jobs.length === 0 && <p className="mt-6 rounded-md bg-neutral-100 p-4 text-ink-muted">{x.noJobs}</p>}
      <ul className="mt-6 grid gap-6">
        {jobs.map((j) => (
          <li key={j.slug} className="rounded-md border border-border p-6 shadow-card">
            <h2 className="text-2xl font-semibold">{j.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">{j.location} · <span className="num">{j.postedAt.slice(0, 10)}</span></p>
            <RichText html={j.description} className="mt-3 text-base leading-7" />
            <details className="mt-4">
              <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.apply}</summary>
              <div className="mt-4 max-w-xl">
                <LeadForm kind={`apply:${j.slug}`} submitLabel={x.send} okText={x.sent} failText={x.failed} requiredText={x.required}
                  fields={[
                    { name: "name", label: x.name, required: true },
                    { name: "email", label: x.email, type: "email", required: true },
                    { name: "phone", label: x.phone, type: "tel", required: true },
                    { name: "message", label: x.message, type: "textarea" },
                  ]} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
