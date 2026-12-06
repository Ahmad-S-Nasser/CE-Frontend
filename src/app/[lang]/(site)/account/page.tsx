import { notFound } from "next/navigation";
import HistoryExplorer from "@/components/member/HistoryExplorer";
import NeedSub from "@/components/member/NeedSub";
import TrendChange from "@/components/TrendChange";
import { cm } from "@/lib/copyMember";
import { isLang } from "@/lib/i18n";
import { memberGet, type Lk, type MemberMe } from "@/lib/member";

type Summary = { avg: number | null; date: string | null; change: number | null; alertsActive: number; alertsFiredWeek: number; notifications: { id: string; text: { ar: string; en: string }; createdAt: string }[] };
export const instant = false;

export default async function Overview({ params }: PageProps<"/[lang]/account">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const x = cm[lang];
  const { data: me } = await memberGet<MemberMe>(lang, "/me");
  const lk = await memberGet<Lk>(lang, "/lookups");
  if (!me || !lk.data) return <NeedSub lang={lang} />;
  const first = lk.data.products[0]?.id ?? "";
  const { data: s } = await memberGet<Summary>(lang, `/summary?productId=${first}`);
  const sub = me.subscription;
  const subLabel = { active: x.subActive, upcoming: x.subUpcoming, expired: x.subExpired, cancelled: x.subCancelled, none: x.subNone }[sub.state];
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-3">
        <section className="rounded-md bg-surface p-5 shadow-card"><p className="text-sm text-ink-muted">{x.subscription}</p><p className="mt-1 text-xl font-bold">{subLabel}</p>
          {sub.end && <p className="text-sm text-ink-muted">{x.endsOn} <span className="num">{sub.end}</span>{sub.daysLeft !== null && <> · <span className="num">{sub.daysLeft}</span> {x.daysLeftWord}</>}</p>}</section>
        <section className="rounded-md bg-surface p-5 shadow-card"><p className="text-sm text-ink-muted">{x.avgToday} {lk.data.products[0]?.name[lang]} · {x.today}</p>
          <p className="mt-1 text-3xl font-bold"><span className="num">{s?.avg?.toLocaleString("en-US") ?? "—"}</span> <span className="text-base font-normal text-ink-muted">{x.unit}</span></p>
          {s?.change !== null && s?.change !== undefined && <p className="mt-1 text-sm"><span className="text-ink-muted">{x.changeSince}: </span><TrendChange value={s.change} /></p>}</section>
        <section className="rounded-md bg-surface p-5 shadow-card"><p className="text-sm text-ink-muted">{x.activeAlerts}</p><p className="mt-1 text-3xl font-bold num">{s?.alertsActive ?? 0}</p><p className="text-sm text-ink-muted"><span className="num">{s?.alertsFiredWeek ?? 0}</span> {x.firedWeek}</p></section>
      </div>
      <HistoryExplorer lang={lang} lookups={lk.data} today={today} initialProductId={first} />
      <section className="rounded-md bg-surface p-5 shadow-card"><h2 className="text-xl font-bold">{x.notifications}</h2>
        <ul className="mt-3 grid gap-2">{(s?.notifications ?? []).map((n) => <li key={n.id} className="rounded-sm bg-neutral-100 p-3 text-sm"><span className="num text-ink-muted">{n.createdAt.slice(0, 10)}</span> · {n.text[lang]}</li>)}
          {(s?.notifications.length ?? 0) === 0 && <li className="text-ink-muted">{x.noNotifs}</li>}</ul></section>
    </div>
  );
}
