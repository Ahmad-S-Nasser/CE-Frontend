"use client";
import { useEffect, useState } from "react";
import LineChart from "@/components/member/LineChart";
import type { L, Lookups } from "@/lib/admin";
import { call } from "./api";

type Ov = { empty: boolean; series: { date: string; avg: number; ma7: number; ma30: number }[];
  stats: { days: number; current: number; first: number; changePct: number; mean: number; median: number; std: number; p10: number; p90: number; min: number; minDate: string; max: number; maxDate: string; volatilityPct: number; meanDailyChangePct: number; biggestRisePct: number; biggestFallPct: number; upDays: number; downDays: number; flatDays: number };
  trend: { slopePerDay: number; slopePerMonth: number; r2: number; resultStd: number; direction: string };
  forecast: { date: string; value: number; lower: number; upper: number }[]; anomalies: { date: string; pct: number; abs: number; z: number }[]; seasonality: { month: number; avg: number; index: number; days: number }[] };
type Reg = { empty: boolean; national: number; spread: number; regions: { id: string; name: string; avg: number; vsNationalPct: number; changePct: number; volatilityPct: number; min: number; max: number; days: number }[] };
type Prod = { empty: boolean; market: number; producers: { rank: number; id: string; name: string; avg: number; vsMarketPct: number; changePct: number; min: number; max: number; days: number }[] };
type Cor = { products: { id: string; name: string }[]; matrix: { r: number | null; n: number }[][] };
type Health = { today: string; activeTradeNames: number; priceRows: number; updatedToday: number; stale3: number; stale7: number; editedLast30Days: number; staleList: { name: string; city: string; last: string; daysAgo: number }[]; coverage: { name: string; rows: number; updatedToday: number }[] };

const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const sign = (n: number) => (n > 0 ? "+" : "") + n.toLocaleString("en-US");
const tone = (n: number) => (n > 0 ? "text-trend-up" : n < 0 ? "text-trend-down" : "text-ink-muted"); // up = costlier (warm), down = cheaper (cool), as on the public table
const iso = (d: Date) => d.toISOString().slice(0, 10);
const Card = ({ title, value, sub }: { title: string; value: React.ReactNode; sub?: React.ReactNode }) => <div className="rounded-md bg-surface p-4 shadow-card"><p className="text-sm text-ink-muted">{title}</p><p className="mt-1 text-2xl font-bold num">{value}</p>{sub && <p className="text-xs text-ink-muted">{sub}</p>}</div>;
const Sec = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => <section className="grid gap-3 rounded-md bg-surface p-5 shadow-card"><div><h2 className="text-xl font-bold">{title}</h2>{note && <p className="text-sm text-ink-muted">{note}</p>}</div>{children}</section>;

export default function AnalyticsBoard({ lookups, today }: { lookups: Lookups; today: string }) {
  const [productId, setProductId] = useState(lookups.products.find((p) => p.active)?.id ?? ""), [gov, setGov] = useState(""), [days, setDays] = useState(180);
  const [ov, setOv] = useState<Ov | null>(null), [reg, setReg] = useState<Reg | null>(null), [prod, setProd] = useState<Prod | null>(null), [cor, setCor] = useState<Cor | null>(null), [health, setHealth] = useState<Health | null>(null);
  const [busy, setBusy] = useState(true), [err, setErr] = useState("");
  const nm = (o: { name: L }) => o.name.ar;

  useEffect(() => { call<Health>("GET", "/analytics/health").then((r) => r.ok && setHealth(r.data as Health)); }, []);
  useEffect(() => {
    let live = true;
    (async () => {
      setBusy(true); setErr("");
      const d = new Date(`${today}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - days); const q = `from=${iso(d)}&to=${today}`;
      const g = gov ? `&governorateId=${gov}` : "";
      const [a, b, c, e] = await Promise.all([
        call<Ov>("GET", `/analytics/overview?${q}&productId=${productId}${g}`), call<Reg>("GET", `/analytics/regions?${q}&productId=${productId}`),
        call<Prod>("GET", `/analytics/producers?${q}&productId=${productId}${g}`), call<Cor>("GET", `/analytics/correlation?${q}${g}`)]);
      if (!live) return;
      if (!a.ok) setErr("تعذّر تحميل التحليلات");
      setOv(a.ok ? (a.data as Ov) : null); setReg(b.ok ? (b.data as Reg) : null); setProd(c.ok ? (c.data as Prod) : null); setCor(e.ok ? (e.data as Cor) : null); setBusy(false);
    })();
    return () => { live = false; };
  }, [productId, gov, days, today]);

  const s = ov && !ov.empty ? ov.stats : null;
  const last = ov && !ov.empty ? ov.series[ov.series.length - 1] : null;
  const chart = ov && !ov.empty ? [
    { label: "متوسط السعر", points: ov.series.map((p) => ({ date: p.date, value: p.avg })) },
    { label: "متوسط متحرك 7 أيام", points: ov.series.map((p) => ({ date: p.date, value: p.ma7 })) },
    { label: "متوسط متحرك 30 يومًا", points: ov.series.map((p) => ({ date: p.date, value: p.ma30 })) },
    ...(ov.forecast.length ? [
      { label: "الاتجاه المتوقع (14 يومًا)", points: [{ date: last!.date, value: last!.avg }, ...ov.forecast.map((p) => ({ date: p.date, value: p.value }))] },
      { label: "الحد الأعلى للتوقع", points: ov.forecast.map((p) => ({ date: p.date, value: p.upper })) },
      { label: "الحد الأدنى للتوقع", points: ov.forecast.map((p) => ({ date: p.date, value: p.lower })) }] : []),
  ] : [];

  return (
    <div className="grid gap-5" aria-busy={busy}>
      {health && (
        <Sec title="صحة البيانات" note={`اليوم ${health.today}`}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Card title="أسماء تجارية نشطة" value={health.activeTradeNames} /><Card title="صفوف الأسعار" value={health.priceRows} />
            <Card title="محدّثة اليوم" value={`${health.updatedToday}/${health.priceRows}`} /><Card title="لم تتحدّث منذ 3 أيام+" value={health.stale3} sub={`${health.stale7} منذ 7 أيام+`} /><Card title="تعديلات آخر 30 يومًا" value={health.editedLast30Days} />
          </div>
          {health.staleList.length > 0 && <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2 text-start">الاسم</th><th className="p-2 text-start">المدينة</th><th className="p-2 text-start">آخر تحديث</th><th className="p-2 text-start">منذ</th></tr></thead><tbody>{health.staleList.map((x, i) => <tr key={i} className="border-t border-border"><td className="p-2">{x.name}</td><td className="p-2">{x.city}</td><td className="num p-2">{x.last}</td><td className="num p-2">{x.daysAgo} يومًا</td></tr>)}</tbody></table></div>}
        </Sec>)}

      <div className="flex flex-wrap items-end gap-3 rounded-md bg-surface p-4 shadow-card">
        <label className="grid gap-1 text-sm font-semibold">المنتج<select className={sel} value={productId} onChange={(e) => setProductId(e.target.value)}>{lookups.products.map((p) => <option key={p.id} value={p.id}>{nm(p)}{p.active ? "" : " (متوقف)"}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-semibold">المحافظة<select className={sel} value={gov} onChange={(e) => setGov(e.target.value)}><option value="">كل المحافظات</option>{lookups.governorates.map((g) => <option key={g.id} value={g.id}>{nm(g)}</option>)}</select></label>
        <div className="flex gap-2" role="group" aria-label="الفترة">{[[30, "30 يومًا"], [90, "90 يومًا"], [180, "6 أشهر"], [365, "سنة"], [730, "سنتان"]].map(([d, l]) => <button key={d} aria-pressed={days === d} onClick={() => setDays(d as number)} className={`min-h-11 rounded-pill px-4 text-sm ${days === d ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{l}</button>)}</div>
      </div>
      {err && <p role="alert" className="rounded-sm bg-danger-tint p-3 text-danger">{err}</p>}
      {busy && <p className="p-6 text-center text-ink-muted">جارٍ التحميل…</p>}
      {!busy && ov?.empty && <p className="rounded-md bg-neutral-100 p-6 text-center text-ink-muted">لا توجد أسعار في هذه الفترة.</p>}

      {!busy && s && ov && (<>
        {s.days < 30 && <p role="note" className="rounded-sm bg-warning-tint p-3 text-sm text-warning">عدد الأيام المسجلة في الفترة {s.days} فقط، فالاتجاه والتقلب والموسمية تقديرات ضعيفة الدلالة. تصبح أوضح بعد استيراد البيانات التاريخية.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Card title="متوسط السعر الحالي" value={s.current.toLocaleString("en-US")} sub="جنيه / طن" />
          <Card title="التغير خلال الفترة" value={<span className={tone(s.changePct)}>{sign(s.changePct)}%</span>} sub={`من ${s.first.toLocaleString("en-US")}`} />
          <Card title="التقلب اليومي (انحراف معياري)" value={`${s.volatilityPct}%`} sub={`أكبر ارتفاع ${sign(s.biggestRisePct)}% · أكبر هبوط ${sign(s.biggestFallPct)}%`} />
          <Card title="الاتجاه الخطي" value={<span className={tone(ov.trend.slopePerMonth)}>{sign(ov.trend.slopePerMonth)}</span>} sub={`جنيه / شهر · R² = ${ov.trend.r2}`} />
          <Card title="أيام الارتفاع / الثبات / الهبوط" value={`${s.upDays} / ${s.flatDays} / ${s.downDays}`} />
        </div>
        <Sec title="السعر والمتوسطات المتحركة والاتجاه المتوقع" note="الاتجاه المتوقع انحدار خطي (OLS) مع نطاق ثقة 95%، وهو تقدير إحصائي وصفي وليس توصية أو ضمانًا.">
          <LineChart series={chart} unit="جنيه" emptyText="لا بيانات" tableLabel="عرض البيانات كجدول" dateLabel="التاريخ" />
        </Sec>
        <div className="grid gap-5 lg:grid-cols-2">
          <Sec title="ملخص إحصائي">
            <table className="w-full text-sm"><tbody>{[["المتوسط", s.mean], ["الوسيط", s.median], ["الانحراف المعياري", s.std], ["المئين 10", s.p10], ["المئين 90", s.p90], ["أقل متوسط يومي", `${s.min.toLocaleString("en-US")} (${s.minDate})`], ["أعلى متوسط يومي", `${s.max.toLocaleString("en-US")} (${s.maxDate})`], ["متوسط التغير اليومي", `${s.meanDailyChangePct}%`], ["الخطأ المعياري للانحدار", ov.trend.resultStd]].map(([k, v]) => <tr key={String(k)} className="border-t border-border first:border-0"><td className="p-2 text-ink-muted">{k}</td><td className="num p-2 font-semibold">{typeof v === "number" ? v.toLocaleString("en-US") : v}</td></tr>)}</tbody></table>
          </Sec>
          <Sec title="تغيرات غير معتادة" note="تغير يومي يبتعد 3 انحرافات معيارية عن المعتاد أو يتجاوز 10% في يوم واحد. راجعها: قد تكون خطأ إدخال.">
            {ov.anomalies.length === 0 ? <p className="text-ink-muted">لا توجد تغيرات غير معتادة.</p> : <table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2 text-start">التاريخ</th><th className="p-2 text-start">التغير</th><th className="p-2 text-start">بالجنيه</th><th className="p-2 text-start">z</th></tr></thead><tbody>{ov.anomalies.map((a) => <tr key={a.date} className="border-t border-border"><td className="num p-2">{a.date}</td><td className={`num p-2 font-semibold ${tone(a.pct)}`}>{sign(a.pct)}%</td><td className="num p-2">{sign(a.abs)}</td><td className="num p-2">{a.z}</td></tr>)}</tbody></table>}
          </Sec>
        </div>
        {ov.seasonality.length > 1 && <Sec title="الموسمية الشهرية" note="مؤشر 100 = متوسط الفترة. يحتاج فترة تغطي عدة أشهر (ويفضَّل سنتان أو أكثر).">
          <div className="grid gap-1">{ov.seasonality.map((m) => <div key={m.month} className="grid grid-cols-[5rem_1fr_6rem] items-center gap-3 text-sm"><span>{MONTHS[m.month - 1]}</span><div className="h-4 rounded-sm bg-neutral-100" dir="ltr"><div className="h-4 rounded-sm bg-brand-700" style={{ width: `${Math.min(100, Math.max(2, m.index / 1.5))}%` }} /></div><span className="num">{m.index} · {m.days} يوم</span></div>)}</div>
        </Sec>}
      </>)}

      {!busy && reg && !reg.empty && <Sec title="مقارنة المحافظات" note={`المتوسط الوطني ${reg.national.toLocaleString("en-US")} · الفارق بين أعلى وأقل محافظة ${reg.spread.toLocaleString("en-US")} جنيه`}>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted">{["المحافظة", "المتوسط", "مقابل الوطني", "التغير في الفترة", "التقلب اليومي", "الأدنى", "الأعلى", "أيام"].map((h) => <th key={h} className="p-2 text-start">{h}</th>)}</tr></thead>
          <tbody>{reg.regions.map((r) => <tr key={r.id} className="border-t border-border"><td className="p-2 font-semibold">{r.name}</td><td className="num p-2">{r.avg.toLocaleString("en-US")}</td><td className={`num p-2 ${tone(r.vsNationalPct)}`}>{sign(r.vsNationalPct)}%</td><td className={`num p-2 ${tone(r.changePct)}`}>{sign(r.changePct)}%</td><td className="num p-2">{r.volatilityPct}%</td><td className="num p-2">{r.min.toLocaleString("en-US")}</td><td className="num p-2">{r.max.toLocaleString("en-US")}</td><td className="num p-2">{r.days}</td></tr>)}</tbody></table></div>
      </Sec>}

      {!busy && prod && !prod.empty && <Sec title="ترتيب الشركات (من الأرخص إلى الأعلى)" note={`متوسط السوق ${prod.market.toLocaleString("en-US")} جنيه`}>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted">{["#", "الشركة", "المتوسط", "مقابل السوق", "التغير في الفترة", "الأدنى", "الأعلى"].map((h) => <th key={h} className="p-2 text-start">{h}</th>)}</tr></thead>
          <tbody>{prod.producers.map((r) => <tr key={r.id} className="border-t border-border"><td className="num p-2">{r.rank}</td><td className="p-2 font-semibold">{r.name}</td><td className="num p-2">{r.avg.toLocaleString("en-US")}</td><td className={`num p-2 ${tone(r.vsMarketPct)}`}>{sign(r.vsMarketPct)}%</td><td className={`num p-2 ${tone(r.changePct)}`}>{sign(r.changePct)}%</td><td className="num p-2">{r.min.toLocaleString("en-US")}</td><td className="num p-2">{r.max.toLocaleString("en-US")}</td></tr>)}</tbody></table></div>
      </Sec>}

      {!busy && cor && cor.products.length > 1 && <Sec title="الارتباط بين المنتجات" note="معامل بيرسون لمتوسطات الأسعار اليومية في الأيام المشتركة (من −1 إلى +1). الارتباط لا يعني السببية.">
        <div className="overflow-x-auto"><table className="text-sm"><thead><tr><th />{cor.products.map((p) => <th key={p.id} className="p-2 text-start">{p.name}</th>)}</tr></thead>
          <tbody>{cor.products.map((p, i) => <tr key={p.id}><th className="p-2 text-start">{p.name}</th>{cor.matrix[i].map((c, j) => <td key={j} className="num p-2 text-center" style={{ background: c.r === null ? undefined : `color-mix(in srgb, var(--color-brand-700) ${Math.round(Math.abs(c.r) * 60)}%, white)`, color: c.r !== null && Math.abs(c.r) > 0.6 ? "white" : undefined }} title={`${c.n} يوم مشترك`}>{c.r ?? "—"}</td>)}</tr>)}</tbody></table></div>
      </Sec>}
    </div>
  );
}
