"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import TrendChange from "@/components/TrendChange";
import { cmap } from "@/lib/copyMap";
import type { Lang } from "@/lib/i18n";
import EgyptMap, { type GovSummary } from "./EgyptMap";

type Overview = { updated: string | null; governorates: (GovSummary & { slug: string; areas: number })[]; producers: ProducerLite[] };
type ProducerLite = { id: string; slug: string; name: string; logo: string | null; brands: number; governorates: number };
type Region = { governorate: { id: string; name: string }; areas: { id: string; name: string; brands: number; producers: number }[]; producers: (Omit<ProducerLite, "governorates"> & { priced: number; products: string[]; avg: number | null; min: number | null; max: number | null })[] };
type Price = { low: number; high: number; avg: number; date: string; updatedAt: string; change: number | null; changePct: number | null };
type Item = { id: string; name: string; product: { id: string; name: string } | null; grade: string | null; strength: number | null; active: boolean; price: Price | null; spark: { date: string; avg: number }[] };
type Detail = { producer: { id: string; name: string; logo: string | null }; scope: { governorate: string | null; area: string | null }; items: Item[]; elsewhere: { id: string; name: string; brands: number }[] };
const num = (n: number | null | undefined) => (n === null || n === undefined ? "—" : n.toLocaleString("en-US"));

/** One fetch with abort + status handling; the same component serves paid members (/api/member/map) and the admin dashboard (/admin/api/map). */
function useJson<T>(url: string | null) {
  const [s, set] = useState<{ data: T | null; err: number | null; loading: boolean }>({ data: null, err: null, loading: !!url });
  useEffect(() => {
    if (!url) return;
    const c = new AbortController(); let live = true;
    queueMicrotask(() => live && set((x) => ({ ...x, loading: true, err: null })));
    fetch(url, { signal: c.signal, cache: "no-store" }).then(async (r) => { if (!live) return; if (!r.ok) return set({ data: null, err: r.status, loading: false }); set({ data: (await r.json()) as T, err: null, loading: false }); }).catch((e) => { if (live && e?.name !== "AbortError") set({ data: null, err: 0, loading: false }); });
    return () => { live = false; c.abort(); };
  }, [url]);
  return s;
}

const initial = (n: string) => n.replace(/^(شركة|الشركة|مجموعة)\s+/, "").replace(/^ال/, "").trim()[0] ?? "•";

function Logo({ src, name, size = "h-16" }: { src: string | null; name: string; size?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" loading="lazy" className={`${size} w-full object-contain`} /> : <span aria-hidden className={`grid ${size} w-full place-items-center rounded-sm bg-brand-100 text-2xl font-bold text-brand-700`}>{initial(name)}</span>;
}

function Spark({ pts }: { pts: { avg: number }[] }) {
  if (pts.length < 2) return <span className="text-ink-muted">—</span>;
  const v = pts.map((p) => p.avg), lo = Math.min(...v), hi = Math.max(...v), W = 84, H = 26;
  const xy = v.map((y, i) => `${(i / (v.length - 1)) * W},${H - 3 - (hi === lo ? 0.5 : (y - lo) / (hi - lo)) * (H - 6)}`).join(" ");
  const up = v[v.length - 1] >= v[0];
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden className={up ? "text-trend-up" : "text-trend-down"}><polyline points={xy} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

export default function MapExplorer({ base, lang }: { base: string; lang: Lang }) {
  const t = cmap[lang];
  const [metric, setMetric] = useState<"producers" | "price">("producers");
  const [gov, setGov] = useState<string | null>(null);
  const [area, setArea] = useState<string | null>(null);
  const [producer, setProducer] = useState<string | null>(null);
  const [wholeCountry, setWholeCountry] = useState(false);
  const [q, setQ] = useState("");

  const ov = useJson<Overview>(`${base}/overview?lang=${lang}`);
  const region = useJson<Region>(gov ? `${base}/region?governorate=${gov}${area ? `&area=${area}` : ""}&lang=${lang}` : null);
  const scopeGov = producer && !wholeCountry ? gov : null;
  const detail = useJson<Detail>(producer ? `${base}/producer/${producer}?lang=${lang}${scopeGov ? `&governorate=${scopeGov}${area ? `&area=${area}` : ""}` : ""}` : null);

  const pickGov = useCallback((id: string | null) => { setGov(id); setArea(null); setProducer(null); setWholeCountry(false); setQ(""); }, []);
  const hasPrices = !!ov.data?.governorates.some((g) => g.avg);
  const list = useMemo(() => {
    const src = gov ? region.data?.producers : ov.data?.producers; const f = q.trim().toLowerCase();
    return (src ?? []).filter((p) => !f || p.name.toLowerCase().includes(f));
  }, [gov, region.data, ov.data, q]);
  const mapNodes = useMemo(() => (gov ? (region.data?.producers.map((p) => ({ id: p.id, name: p.name, logo: p.logo })) ?? ov.data?.governorates.find((g) => g.id === gov)?.list ?? []) : []), [gov, region.data, ov.data]);
  const govName = ov.data?.governorates.find((g) => g.id === gov)?.name;
  const areaName = region.data?.areas.find((a) => a.id === area)?.name;
  const sel = "min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";

  if (ov.err === 403) return <p role="alert" className="rounded-md bg-warning-tint p-4">{t.needSub}</p>;
  if (ov.err !== null) return <p role="alert" className="rounded-md bg-danger-tint p-4 text-danger">{t.error}</p>;

  const grouped = (detail.data?.items ?? []).reduce<Record<string, Item[]>>((a, i) => { (a[i.product?.name ?? "—"] ??= []).push(i); return a; }, {});

  return (
    <div className="grid gap-4">
      <p className="max-w-3xl text-ink-muted">{t.intro}</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-2xl">
        <label className="grid gap-1 text-sm font-semibold">{t.pickGov}
          <select className={sel} value={gov ?? ""} onChange={(e) => pickGov(e.target.value || null)}><option value="">{t.all}</option>{ov.data?.governorates.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">{t.metric}
          <select className={sel} value={metric} onChange={(e) => setMetric(e.target.value as "producers" | "price")}><option value="producers">{t.byProducers}</option><option value="price" disabled={!hasPrices}>{t.byPrice}</option></select>
        </label>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <EgyptMap data={ov.data?.governorates ?? []} selected={gov} metric={metric} onSelect={pickGov} nodes={mapNodes} activeProducer={producer} onPickProducer={setProducer} t={t} />

        <section aria-live="polite" className="grid min-w-0 gap-3 rounded-md bg-surface p-4 shadow-card">
          {/* ---- breadcrumb ---- */}
          <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-1 text-sm">
            <button type="button" className="font-semibold text-brand-700 underline" onClick={() => pickGov(null)}>{t.all}</button>
            {gov && <><span aria-hidden>›</span><button type="button" className={`font-semibold ${producer || area ? "text-brand-700 underline" : ""}`} onClick={() => { setArea(null); setProducer(null); }}>{govName}</button></>}
            {area && <><span aria-hidden>›</span><button type="button" className={`font-semibold ${producer ? "text-brand-700 underline" : ""}`} onClick={() => setProducer(null)}>{areaName}</button></>}
            {producer && detail.data && <><span aria-hidden>›</span><span className="font-semibold">{detail.data.producer.name}</span></>}
          </nav>

          {!producer && (<>
            {gov && region.data && region.data.areas.length > 0 && (
              <div>
                <h3 className="mb-1 text-sm font-semibold text-ink-muted">{t.areas}</h3>
                <div className="flex flex-wrap gap-2">
                  {[{ id: "", name: t.wholeGov, producers: 0, brands: 0 }, ...region.data.areas].map((a) => (
                    <button key={a.id} type="button" aria-pressed={(area ?? "") === a.id} onClick={() => setArea(a.id || null)} className={`min-h-9 rounded-pill border-2 px-3 text-sm font-semibold ${(area ?? "") === a.id ? "border-brand-900 bg-brand-900 text-on-dark" : "border-border-strong hover:bg-brand-100"}`}>{a.name}{a.id && <span className="num ms-1 opacity-80">({a.producers})</span>}</button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-bold">{gov ? (areaName ?? govName) : t.all} <span className="num text-sm font-normal text-ink-muted">· {list.length} {t.producers}</span></h2>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.filter} aria-label={t.filter} className="ms-auto min-h-9 w-full max-w-56 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm" />
            </div>
            {(gov ? region.loading : ov.loading) && <p className="text-ink-muted">{t.loading}</p>}
            {region.err !== null && gov && <p role="alert" className="text-danger">{t.error}</p>}
            {!(gov ? region.loading : ov.loading) && list.length === 0 && <p className="text-ink-muted">{t.none}</p>}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {list.map((p) => {
                const r = p as Region["producers"][number] & { governorates?: number };
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => setProducer(p.id)} className="grid h-full w-full content-start gap-2 rounded-md border-2 border-border bg-surface p-3 text-start transition hover:border-brand-700 hover:shadow-card focus-visible:border-brand-700">
                      <Logo src={p.logo} name={p.name} />
                      <span className="text-sm font-bold leading-snug">{p.name}</span>
                      <span className="num text-xs text-ink-muted">{p.brands} {t.brands}{r.governorates ? ` · ${r.governorates} ${t.governorates}` : ""}</span>
                      {gov && <span className="num text-xs">{r.avg ? <>{t.avg} <b>{num(r.avg)}</b></> : <span className="text-ink-muted">{t.noPrice}</span>}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>)}

          {/* ---- producer details ---- */}
          {producer && (<>
            {detail.loading && <p className="text-ink-muted">{t.loading}</p>}
            {detail.err !== null && <p role="alert" className="text-danger">{t.error}</p>}
            {detail.data && (<>
              <div className="flex flex-wrap items-center gap-4">
                <div className="w-28 shrink-0 rounded-sm border border-border bg-surface p-1"><Logo src={detail.data.producer.logo} name={detail.data.producer.name} size="h-14" /></div>
                <div className="min-w-0 flex-1"><h2 className="text-xl font-bold">{detail.data.producer.name}</h2><p className="text-sm text-ink-muted">{detail.data.items.length} {t.brands}</p></div>
                <button type="button" onClick={() => setProducer(null)} className="min-h-9 rounded-sm border-2 border-border-strong px-3 text-sm font-semibold hover:bg-brand-100">{t.backToList}</button>
              </div>
              {gov && (
                <fieldset className="flex flex-wrap gap-2 text-sm"><legend className="sr-only">{t.scope}</legend>
                  {([[false, `${t.inGov} ${areaName ?? govName}`], [true, t.wholeEgypt]] as const).map(([w, l]) => (
                    <button key={String(w)} type="button" aria-pressed={wholeCountry === w} onClick={() => setWholeCountry(w)} className={`min-h-9 rounded-pill border-2 px-3 font-semibold ${wholeCountry === w ? "border-brand-900 bg-brand-900 text-on-dark" : "border-border-strong hover:bg-brand-100"}`}>{l}</button>
                  ))}
                </fieldset>
              )}
              {Object.entries(grouped).map(([prod, items]) => (
                <section key={prod} aria-label={prod} className="overflow-hidden rounded-md border border-border">
                  <h3 className="bg-brand-50 p-2 font-bold">{prod}</h3>
                  <ul className="divide-y divide-border">
                    {items.map((i) => (
                      <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 p-3">
                        <div className="min-w-0">
                          <div className="font-semibold leading-snug">{i.name}{!i.active && <span className="ms-2 rounded-pill bg-neutral-100 px-2 py-0.5 text-xs font-normal text-ink-muted">{t.stopped}</span>}</div>
                          <div className="num text-xs text-ink-muted">{[i.grade, i.strength].filter(Boolean).join(" · ") || "—"}</div>
                        </div>
                        {i.price ? (
                          <div className="text-end"><div className="num text-lg font-bold leading-tight">{num(i.price.avg)} <span className="font-sans text-xs font-normal text-ink-muted">{t.unit}</span></div><div className="mt-0.5 flex items-center justify-end gap-2"><TrendChange value={i.price.change} /><Spark pts={i.spark} /></div></div>
                        ) : <div className="text-end text-sm text-ink-muted">{t.noPrice}</div>}
                        {i.price && <div className="num col-span-2 flex flex-wrap items-center gap-x-4 text-xs text-ink-muted"><span>{t.price}: {num(i.price.low)} – {num(i.price.high)}</span><span>{t.updated}: {i.price.date}</span></div>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <p className="text-xs text-ink-muted">{t.priceNote}</p>
              {detail.data.elsewhere.length > 0 && (
                <div><h3 className="mb-1 text-sm font-semibold text-ink-muted">{t.availableIn}</h3>
                  <div className="flex flex-wrap gap-1.5">{detail.data.elsewhere.map((e) => <button key={e.id} type="button" onClick={() => { const p = producer; setGov(e.id); setArea(null); setWholeCountry(false); setProducer(p); }} className={`min-h-8 rounded-pill border px-2.5 text-xs font-semibold ${e.id === gov ? "border-brand-900 bg-brand-900 text-on-dark" : "border-border-strong hover:bg-brand-100"}`}>{e.name} <span className="num opacity-80">({e.brands})</span></button>)}</div>
                </div>
              )}
            </>)}
          </>)}
        </section>
      </div>
    </div>
  );
}
