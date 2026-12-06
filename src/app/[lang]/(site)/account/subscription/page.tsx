import { notFound } from "next/navigation";
import AccountPanel from "@/components/member/AccountPanel";
import { getPlans } from "@/lib/api";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";
import { memberGet, type MemberMe } from "@/lib/member";

type Period = { id: string; plan: { ar: string; en: string }; start: string; end: string; cancelled: boolean };
export const instant = false;
export default async function SubscriptionPage({ params }: PageProps<"/[lang]/account/subscription">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = cm[lang];
  const [{ data: me }, { data: periods }, plans] = await Promise.all([memberGet<MemberMe>(lang, "/me"), memberGet<Period[]>(lang, "/subscriptions"), getPlans(lang)]);
  if (!me) return null;
  const s = me.subscription;
  const label = { active: x.subActive, upcoming: x.subUpcoming, expired: x.subExpired, cancelled: x.subCancelled, none: x.subNone }[s.state];
  return (
    <div className="grid gap-6">
      <section className="rounded-md bg-surface p-5 shadow-card">
        <p className={`inline-block rounded-pill px-3 py-1 text-sm font-semibold ${s.state === "active" ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{label}</p>
        {s.plan && <p className="mt-2 text-lg">{s.plan[lang]} · <span className="num">{s.start}</span> → <span className="num">{s.end}</span></p>}
        {s.state === "active" && <p className="text-sm text-ink-muted">{x.activatedBy}</p>}
      </section>
      <section className="rounded-md bg-surface p-5 shadow-card"><h2 className="text-xl font-bold">{x.periods}</h2>
        <ul className="mt-2 grid gap-1 text-sm">{(periods ?? []).map((p) => <li key={p.id} className={p.cancelled ? "text-ink-muted line-through" : ""}>{p.plan[lang]} · <span className="num">{p.start}</span> → <span className="num">{p.end}</span></li>)}{(periods?.length ?? 0) === 0 && <li className="text-ink-muted">{x.noPeriods}</li>}</ul></section>
      <AccountPanel lang={lang} me={me} plans={plans.map((p) => ({ id: p.id, name: p.name }))} />
    </div>
  );
}
