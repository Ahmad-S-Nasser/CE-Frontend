import { notFound } from "next/navigation";
import NeedSub from "@/components/member/NeedSub";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";
import { memberGet } from "@/lib/member";

export const instant = false;
export default async function ReportsPage({ params }: PageProps<"/[lang]/account/reports">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = cm[lang];
  const r = await memberGet<{ month: string; partial: boolean }[]>(lang, "/reports");
  if (!r.data) return <NeedSub lang={lang} />;
  return (
    <section className="grid gap-3"><h2 className="text-2xl font-bold">{x.monthly}</h2><p className="text-sm text-ink-muted">{x.reportNote}</p>
      <ul className="grid gap-2">{r.data.map((m) => (
        <li key={m.month} className="flex items-center justify-between gap-3 rounded-md bg-surface p-4 shadow-card">
          <span><b>{x.reportOf} <span className="num">{m.month}</span></b>{m.partial && <span className="ms-2 text-sm text-ink-muted">{x.partial}</span>}<span className="ms-2 text-sm text-ink-muted">PDF</span></span>
          <a href={`/api/member/reports/${m.month}.pdf`} className="inline-flex min-h-11 items-center rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.download}</a>
        </li>))}</ul></section>
  );
}
