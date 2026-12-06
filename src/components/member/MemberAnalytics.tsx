"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { Lk } from "@/lib/member";
import LineChart from "./LineChart";
import { mcall } from "./api";

type Ov = { empty: boolean; series: { date: string; avg: number; ma7: number; ma30: number }[];
  stats: { days: number; current: number; first: number; changePct: number; mean: number; median: number; std: number; p10: number; p90: number; min: number; minDate: string; max: number; maxDate: string; volatilityPct: number; biggestRisePct: number; biggestFallPct: number; upDays: number; downDays: number; flatDays: number };
  trend: { slopePerMonth: number; r2: number };
  forecast: { date: string; value: number; lower: number; upper: number }[]; seasonality: { month: number; index: number; days: number }[] };
type Reg = { empty: boolean; national: number; spread: number; regions: { id: string; name: string; avg: number; vsNationalPct: number; changePct: number; volatilityPct: number; min: number; max: number }[] };
type Prod = { empty: boolean; market: number; producers: { rank: number; id: string; name: string; avg: number; vsMarketPct: number; changePct: number }[] };
type Cor = { products: { id: string; name: string }[]; matrix: { r: number | null; n: number }[][] };

const T = {
  ar: { title: "التحليلات", intro: "اتجاه الأسعار والتقلب والتوقع الإحصائي ومقارنة المحافظات والشركات.", product: "المنتج", city: "المحافظة", all: "كل المحافظات", range: "الفترة", d30: "30 يومًا", d90: "90 يومًا", d180: "6 أشهر", d365: "سنة", d730: "سنتان",
    load: "جارٍ التحميل…", err: "تعذّر تحميل التحليلات", none: "لا توجد أسعار في هذه الفترة.", weak: "عدد الأيام المسجلة في الفترة قليل، فالاتجاه والتقلب والموسمية تقديرات ضعيفة الدلالة.",
    cur: "متوسط السعر الحالي", unit: "جنيه / طن", chg: "التغير خلال الفترة", vol: "التقلب اليومي", trend: "الاتجاه الخطي", perMonth: "جنيه / شهر", days: "أيام الارتفاع / الثبات / الهبوط",
    chartT: "السعر والمتوسطات المتحركة والاتجاه المتوقع", chartN: "الاتجاه المتوقع انحدار خطي مع نطاق ثقة 95%. تقدير إحصائي وصفي وليس توصية أو ضمانًا.", price: "متوسط السعر", ma7: "متوسط متحرك 7 أيام", ma30: "متوسط متحرك 30 يومًا", fc: "الاتجاه المتوقع (14 يومًا)", up: "الحد الأعلى للتوقع", lo: "الحد الأدنى للتوقع",
    sum: "ملخص إحصائي", mean: "المتوسط", median: "الوسيط", std: "الانحراف المعياري", p10: "المئين 10", p90: "المئين 90", min: "أقل متوسط يومي", max: "أعلى متوسط يومي",
    regions: "مقارنة المحافظات", regN: "المتوسط الوطني", spread: "الفارق بين أعلى وأقل محافظة", gov: "المحافظة", avg: "المتوسط", vsNat: "مقابل الوطني", periodChg: "التغير في الفترة", lowest: "الأدنى", highest: "الأعلى",
    prods: "ترتيب الشركات (من الأرخص إلى الأعلى)", market: "متوسط السوق", company: "الشركة", vsMkt: "مقابل السوق",
    corr: "الارتباط بين المنتجات", corrN: "معامل بيرسون لمتوسطات الأسعار اليومية (من −1 إلى +1). الارتباط لا يعني السببية.", season: "الموسمية الشهرية", seasonN: "مؤشر 100 = متوسط الفترة.", data: "عرض البيانات كجدول", date: "التاريخ", currency: "جنيه",
    months: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"] },
  en: { title: "Analytics", intro: "Price trend, volatility, a statistical outlook, and governorate and company comparisons.", product: "Product", city: "Governorate", all: "All governorates", range: "Period", d30: "30 days", d90: "90 days", d180: "6 months", d365: "1 year", d730: "2 years",
    load: "Loading…", err: "Could not load analytics", none: "No prices in this period.", weak: "Few days are recorded in this period, so trend, volatility and seasonality are weak estimates.",
    cur: "Current average price", unit: "EGP / ton", chg: "Change over the period", vol: "Daily volatility", trend: "Linear trend", perMonth: "EGP / month", days: "Up / flat / down days",
    chartT: "Price, moving averages and trend outlook", chartN: "The outlook is a linear regression with a 95% band. A descriptive statistical estimate, not advice or a guarantee.", price: "Average price", ma7: "7-day moving average", ma30: "30-day moving average", fc: "Trend outlook (14 days)", up: "Outlook upper bound", lo: "Outlook lower bound",
    sum: "Statistical summary", mean: "Mean", median: "Median", std: "Standard deviation", p10: "10th percentile", p90: "90th percentile", min: "Lowest daily average", max: "Highest daily average",
    regions: "Governorate comparison", regN: "National average", spread: "Gap between highest and lowest governorate", gov: "Governorate", avg: "Average", vsNat: "vs national", periodChg: "Change in period", lowest: "Lowest", highest: "Highest",
    prods: "Company ranking (cheapest to highest)", market: "Market average", company: "Company", vsMkt: "vs market",
    corr: "Correlation between products", corrN: "Pearson coefficient of daily average prices (−1 to +1). Correlation does not imply causation.", season: "Monthly seasonality", seasonN: "Index 100 = the period average.", data: "Show data as a table", date: "Date", currency: "EGP",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] },
} satisfies Record<Lang, Record<string, unknown>>;

const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
const sign = (n: number) => (n > 0 ? "+" : "") + n.toLocaleString("en-US");
const tone = (n: number) => (n > 0 ? "text-trend-up" : n < 0 ? "text-trend-down" : "text-ink-muted"); // green = up, red = down
const Card = ({ title, value, sub }: { title: string; value: React.ReactNode; sub?: React.ReactNode }) => <div className="rounded-md bg-surface p-4 shadow-card"><p className="text-sm text-ink-muted">{title}</p><p className="mt-1 text-2xl font-bold num">{value}</p>{sub && <p className="text-xs text-ink-muted">{sub}</p>}</div>;
const Sec = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => <section className="grid gap-3 rounded-md bg-surface p-5 shadow-card"><div><h2 className="text-xl font-bold">{title}</h2>{note && <p className="text-sm text-ink-muted">{note}</p>}</div>{children}</section>;

/** Subscriber analytics: same statistics as the admin tab minus data-entry diagnostics. The server enforces the subscription on every call. */
export default function MemberAnalytics({ lang, lookups, today }: { lang: Lang; lookups: Lk; today: string }) {
  const x = T[lang];
  const [productId, setProductId] = useState(lookups.products[0]?.id ?? ""), [gov, setGov] = useState(""), [days, setDays] = useState(180);
  const [ov, setOv] = useState<Ov | null>(null), [reg, setReg] = useState<Reg | null>(null), [prod, setProd] = useState<Prod | null>(null), [cor, setCor] = useState<Cor | null>(null);
  const [busy, setBusy] = useState(true), [err, setErr] = useState("");

  useEffect(() => {
    let live = true;
    (async () => {
      setBusy(true); setErr("");
      const d = new Date(`${today}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - days); const q = `from=${d.toISOString().slice(0, 10)}&to=${today}`, g = gov ? `&governorateId=${gov}` : "";
      const [a, b, c, e] = await Promise.all([mcall<Ov>("GET", `/analytics/overview?${q}&productId=${productId}${g}`), mcall<Reg>("GET", `/analytics/regions?${q}&productId=${productId}`), mcall<Prod>("GET", `/analytics/producers?${q}&productId=${productId}${g}`), mcall<Cor>("GET", `/analytics/correlation?${q}${g}`)]);
      if (!live) return;
      if (!a.ok) setErr(x.err);
      setOv(a.ok ? (a.data as Ov) : null); setReg(b.ok ? (b.data as Reg) : null); setProd(c.ok ? (c.data as Prod) : null); setCor(e.ok ? (e.data as Cor) : null); setBusy(false);
    })();
    return () => { live = false; };
  }, [productId, gov, days, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const s = ov && !ov.empty ? ov.stats : null, last = ov && !ov.empty ? ov.series[ov.series.length - 1] : null;
  const chart = ov && !ov.empty ? [
    { label: x.price, points: ov.series.map((p) => ({ date: p.date, value: p.avg })) }, { label: x.ma7, points: ov.series.map((p) => ({ date: p.date, value: p.ma7 })) }, { label: x.ma30, points: ov.series.map((p) => ({ date: p.date, value: p.ma30 })) },
    ...(ov.forecast.length ? [{ label: x.fc, points: [{ date: last!.date, value: last!.avg }, ...ov.forecast.map((p) => ({ date: p.date, value: p.value }))] }, { label: x.up, points: ov.forecast.map((p) => ({ date: p.date, value: p.upper })) }, { label: x.lo, points: ov.forecast.map((p) => ({ date: p.date, value: p.lower })) }] : []),
  ] : [];
  const th = (h: string) => <th key={h} className="p-2 text-start">{h}</th>;

  return (
    <div className="grid gap-5" aria-busy={busy}>
      <div><h2 className="text-2xl font-bold">{x.title}</h2><p className="text-sm text-ink-muted">{x.intro}</p></div>
      <div className="flex flex-wrap items-end gap-3 rounded-md bg-surface p-4 shadow-card">
        <label className="grid gap-1 text-sm font-semibold">{x.product}<select className={sel} value={productId} onChange={(e) => setProductId(e.target.value)}>{lookups.products.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}</select></label>
        <label className="grid gap-1 text-sm font-semibold">{x.city}<select className={sel} value={gov} onChange={(e) => setGov(e.target.value)}><option value="">{x.all}</option>{lookups.governorates.map((g) => <option key={g.id} value={g.id}>{g.name[lang]}</option>)}</select></label>
        <div className="flex gap-2" role="group" aria-label={x.range}>{([[30, x.d30], [90, x.d90], [180, x.d180], [365, x.d365], [730, x.d730]] as [number, string][]).map(([d, l]) => <button key={d} aria-pressed={days === d} onClick={() => setDays(d)} className={`min-h-11 rounded-pill px-4 text-sm ${days === d ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{l}</button>)}</div>
      </div>
      {err && <p role="alert" className="rounded-sm bg-danger-tint p-3 text-danger">{err}</p>}
      {busy && <p className="p-6 text-center text-ink-muted">{x.load}</p>}
      {!busy && ov?.empty && <p className="rounded-md bg-neutral-100 p-6 text-center text-ink-muted">{x.none}</p>}

      {!busy && s && ov && (<>
        {s.days < 30 && <p role="note" className="rounded-sm bg-warning-tint p-3 text-sm text-warning">{x.weak}</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Card title={x.cur} value={s.current.toLocaleString("en-US")} sub={x.unit} /><Card title={x.chg} value={<span className={tone(s.changePct)}>{sign(s.changePct)}%</span>} sub={`${s.first.toLocaleString("en-US")} →`} />
          <Card title={x.vol} value={`${s.volatilityPct}%`} sub={`${sign(s.biggestRisePct)}% / ${sign(s.biggestFallPct)}%`} /><Card title={x.trend} value={<span className={tone(ov.trend.slopePerMonth)}>{sign(ov.trend.slopePerMonth)}</span>} sub={`${x.perMonth} · R² = ${ov.trend.r2}`} />
          <Card title={x.days} value={`${s.upDays} / ${s.flatDays} / ${s.downDays}`} />
        </div>
        <Sec title={x.chartT} note={x.chartN}><LineChart series={chart} unit={x.currency} emptyText={x.none} tableLabel={x.data} dateLabel={x.date} /></Sec>
        <Sec title={x.sum}><table className="w-full text-sm"><tbody>{([[x.mean, s.mean], [x.median, s.median], [x.std, s.std], [x.p10, s.p10], [x.p90, s.p90], [x.min, `${s.min.toLocaleString("en-US")} (${s.minDate})`], [x.max, `${s.max.toLocaleString("en-US")} (${s.maxDate})`]] as [string, number | string][]).map(([k, v]) => <tr key={k} className="border-t border-border first:border-0"><td className="p-2 text-ink-muted">{k}</td><td className="num p-2 font-semibold">{typeof v === "number" ? v.toLocaleString("en-US") : v}</td></tr>)}</tbody></table></Sec>
        {ov.seasonality.length > 1 && <Sec title={x.season} note={x.seasonN}><div className="grid gap-1">{ov.seasonality.map((m) => <div key={m.month} className="grid grid-cols-[5rem_1fr_4rem] items-center gap-3 text-sm"><span>{x.months[m.month - 1]}</span><div className="h-4 rounded-sm bg-neutral-100" dir="ltr"><div className="h-4 rounded-sm bg-brand-700" style={{ width: `${Math.min(100, Math.max(2, m.index / 1.5))}%` }} /></div><span className="num">{m.index}</span></div>)}</div></Sec>}
      </>)}

      {!busy && reg && !reg.empty && <Sec title={x.regions} note={`${x.regN} ${reg.national.toLocaleString("en-US")} · ${x.spread}: ${reg.spread.toLocaleString("en-US")} ${x.currency}`}>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted">{[x.gov, x.avg, x.vsNat, x.periodChg, x.vol, x.lowest, x.highest].map(th)}</tr></thead>
          <tbody>{reg.regions.map((r) => <tr key={r.id} className="border-t border-border"><td className="p-2 font-semibold">{r.name}</td><td className="num p-2">{r.avg.toLocaleString("en-US")}</td><td className={`num p-2 ${tone(r.vsNationalPct)}`}>{sign(r.vsNationalPct)}%</td><td className={`num p-2 ${tone(r.changePct)}`}>{sign(r.changePct)}%</td><td className="num p-2">{r.volatilityPct}%</td><td className="num p-2">{r.min.toLocaleString("en-US")}</td><td className="num p-2">{r.max.toLocaleString("en-US")}</td></tr>)}</tbody></table></div></Sec>}

      {!busy && prod && !prod.empty && <Sec title={x.prods} note={`${x.market} ${prod.market.toLocaleString("en-US")} ${x.currency}`}>
        <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted">{["#", x.company, x.avg, x.vsMkt, x.periodChg].map(th)}</tr></thead>
          <tbody>{prod.producers.map((r) => <tr key={r.id} className="border-t border-border"><td className="num p-2">{r.rank}</td><td className="p-2 font-semibold">{r.name}</td><td className="num p-2">{r.avg.toLocaleString("en-US")}</td><td className={`num p-2 ${tone(r.vsMarketPct)}`}>{sign(r.vsMarketPct)}%</td><td className={`num p-2 ${tone(r.changePct)}`}>{sign(r.changePct)}%</td></tr>)}</tbody></table></div></Sec>}

      {!busy && cor && cor.products.length > 1 && <Sec title={x.corr} note={x.corrN}>
        <div className="overflow-x-auto"><table className="text-sm"><thead><tr><th />{cor.products.map((p) => <th key={p.id} className="p-2 text-start">{p.name}</th>)}</tr></thead>
          <tbody>{cor.products.map((p, i) => <tr key={p.id}><th className="p-2 text-start">{p.name}</th>{cor.matrix[i].map((c, j) => <td key={j} className="num p-2 text-center" style={{ background: c.r === null ? undefined : `color-mix(in srgb, var(--color-brand-700) ${Math.round(Math.abs(c.r) * 60)}%, white)`, color: c.r !== null && Math.abs(c.r) > 0.6 ? "white" : undefined }}>{c.r ?? "—"}</td>)}</tr>)}</tbody></table></div></Sec>}
    </div>
  );
}
