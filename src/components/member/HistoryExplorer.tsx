"use client";
import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";
import type { Lk } from "@/lib/member";
import LineChart, { type Series } from "./LineChart";
import { mcall } from "./api";

type Sel = { productId: string; governorateId: string };
type Pt = { date: string; avg: number };
const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Price history chart. single = overview (one series); multi = compare page (up to 4 product/governorate series). Server enforces the subscription on every call. */
export default function HistoryExplorer({ lang, lookups, today, multi = false, initialProductId }: { lang: Lang; lookups: Lk; today: string; multi?: boolean; initialProductId?: string }) {
  const x = cm[lang];
  const [list, setList] = useState<Sel[]>([{ productId: initialProductId ?? lookups.products[0]?.id ?? "", governorateId: "" }]);
  const [days, setDays] = useState(90), [data, setData] = useState<Pt[][]>([]), [busy, setBusy] = useState(true), [err, setErr] = useState("");
  const from = useMemo(() => { const d = new Date(`${today}T00:00:00Z`); d.setUTCDate(d.getUTCDate() - days); return iso(d); }, [today, days]);
  const nm = (o: { name: { ar: string; en: string } }) => o.name[lang];
  const label = (s: Sel) => `${lookups.products.find((p) => p.id === s.productId)?.name[lang] ?? ""}${s.governorateId ? ` — ${lookups.governorates.find((g) => g.id === s.governorateId)?.name[lang]}` : ""}`;

  useEffect(() => {
    let live = true;
    (async () => {
      setBusy(true); setErr("");
      const res = await Promise.all(list.map((s) => s.productId ? mcall<Pt[]>("GET", `/series?productId=${s.productId}${s.governorateId ? `&governorateId=${s.governorateId}` : ""}&from=${from}&to=${today}`) : Promise.resolve(null)));
      if (!live) return;
      if (res.some((r) => r && !r.ok)) setErr(x.error);
      setData(res.map((r) => (r && r.ok && Array.isArray(r.data) ? (r.data as unknown as Pt[]) : [])));
      setBusy(false);
    })();
    return () => { live = false; };
  }, [list, from, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const series: Series[] = list.map((s, i) => ({ label: label(s), points: (data[i] ?? []).map((p) => ({ date: p.date, value: p.avg })) }));
  const setAt = (i: number, patch: Partial<Sel>) => setList(list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const exp = (s: Sel, ext: "xlsx" | "csv") => `/api/member/export.${ext}?productId=${s.productId}${s.governorateId ? `&governorateId=${s.governorateId}` : ""}&from=${from}&to=${today}`;

  return (
    <section className="grid gap-4 rounded-md bg-surface p-5 shadow-card" aria-busy={busy}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold">{x.history}</h2>
        <div className="flex gap-2" role="group" aria-label={x.range}>
          {[[30, x.r30], [90, x.r90], [365, x.r365]].map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d as number)} className={`min-h-9 rounded-pill px-4 text-sm ${days === d ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{l}</button>)}
        </div>
      </div>

      {list.map((s, i) => (
        <div key={i} className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-semibold">{x.product}<select className={sel} value={s.productId} onChange={(e) => setAt(i, { productId: e.target.value })}>{lookups.products.map((p) => <option key={p.id} value={p.id}>{nm(p)}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">{x.city}<select className={sel} value={s.governorateId} onChange={(e) => setAt(i, { governorateId: e.target.value })}><option value="">{x.allCities}</option>{lookups.governorates.map((g) => <option key={g.id} value={g.id}>{nm(g)}</option>)}</select></label>
          {multi && list.length > 1 && <button type="button" onClick={() => setList(list.filter((_, j) => j !== i))} className="min-h-11 rounded-sm px-3 text-sm text-danger hover:bg-danger-tint">{x.remove}</button>}
          {multi && s.productId && <span className="flex gap-2 text-sm"><a className="text-brand-700 underline" href={exp(s, "xlsx")}>{x.exportX}</a><a className="text-brand-700 underline" href={exp(s, "csv")}>CSV</a></span>}
        </div>))}
      {multi && list.length < 4 && <div><button type="button" onClick={() => setList([...list, { productId: lookups.products[0]?.id ?? "", governorateId: "" }])} className="min-h-11 rounded-md bg-brand-100 px-4 text-sm font-semibold hover:bg-brand-300">+ {x.addSeries} <span className="text-ink-muted">({x.maxSeries})</span></button></div>}

      {err && <p role="alert" className="rounded-sm bg-danger-tint p-3 text-danger">{err}</p>}
      {busy ? <p className="p-6 text-center text-ink-muted">{x.loading}</p> : <LineChart series={series} unit={x.unit} emptyText={x.noData} tableLabel={x.showData} dateLabel={x.date} />}

      {!multi && list[0].productId && <div className="flex flex-wrap gap-3 text-sm"><a className="inline-flex min-h-11 items-center rounded-md bg-cta px-4 font-semibold text-ink hover:bg-cta-hover" href={exp(list[0], "xlsx")}>{x.exportX}</a><a className="inline-flex min-h-11 items-center rounded-md bg-brand-100 px-4 font-semibold hover:bg-brand-300" href={exp(list[0], "csv")}>{x.exportC}</a></div>}
    </section>
  );
}
