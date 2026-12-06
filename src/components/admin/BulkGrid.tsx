"use client";
import { useMemo, useState } from "react";
import type { L, Lookups } from "@/lib/admin";
import { call, msg } from "./api";
import Modal from "./Modal";

type ListRow = { tradeNameId: string; name: L; governorateId: string; areaId: string | null; high: number; low: number };
type Cell = { high: string; low: string };
type Review = { rows: { tradeNameId: string; name: L; governorateId: string; areaId: string | null; beforeHigh: number | null; beforeLow: number | null; afterHigh: number; afterLow: number; diff: number | null; pct: number | null; warn: boolean }[]; warnings: number };

const input = "box-border min-h-9 w-24 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm num";
const key = (t: string, g: string, a: string | null) => `${t}|${g}|${a ?? ""}`;

export default function BulkGrid({ lookups, today }: { lookups: Lookups; today: string }) {
  const [productId, setProductId] = useState(""), [producerId, setProducerId] = useState("");
  const [cities, setCities] = useState<{ governorateId: string; areaId: string }[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [mode, setMode] = useState<"day" | "range">("day");
  const [date, setDate] = useState(today), [to, setTo] = useState(today), [conflict, setConflict] = useState<"replace" | "skip">("replace");
  const [names, setNames] = useState<{ id: string; name: L }[]>([]);
  const [base, setBase] = useState<Record<string, { high: number; low: number }>>({});
  const [vals, setVals] = useState<Record<string, Cell>>({});
  const [history, setHistory] = useState<Record<string, Cell>[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [fill, setFill] = useState({ high: "", low: "" }), [step, setStep] = useState({ amount: "", kind: "amount" as "amount" | "percent", dir: 1 });
  const [review, setReview] = useState<Review | null>(null);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false), [done, setDone] = useState("");

  const cityKey = (c: { governorateId: string; areaId: string }) => `${c.governorateId}|${c.areaId}`;
  const label = (c: { governorateId: string; areaId: string }) => `${lookups.governorates.find((g) => g.id === c.governorateId)?.name.ar}${c.areaId ? ` — ${lookups.areas.find((a) => a.id === c.areaId)?.name.ar}` : ""}`;

  const push = (next: Record<string, Cell>) => { setHistory((h) => [...h.slice(-20), vals]); setVals(next); };

  async function load() {
    setErr(""); setDone("");
    if (!productId || cities.length === 0) return setErr("اختر المنتج ومدينة واحدة على الأقل");
    const tn = lookups.tradeNames.filter((t) => t.active && t.productId === productId && (!producerId || t.producerId === producerId));
    const b: Record<string, { high: number; low: number }> = {};
    await Promise.all([...new Set(cities.map((c) => c.governorateId))].map(async (g) => {
      const r = await call<{ rows: ListRow[] }>("GET", `/prices?product=${productId}&governorate=${g}&pageSize=100${producerId ? `&producer=${producerId}` : ""}`);
      if (r.ok) for (const x of r.data.rows) b[key(x.tradeNameId, x.governorateId, x.areaId)] = { high: x.high, low: x.low };
    }));
    setNames(tn.map((t) => ({ id: t.id, name: t.name }))); setBase(b); setVals({}); setHistory([]); setSelected([]);
  }

  const cell = (t: string, c: { governorateId: string; areaId: string }) => key(t, c.governorateId, c.areaId || null);
  const sold = (t: string, c: { governorateId: string; areaId: string }) => !!base[cell(t, c)]; // a name not sold in a city is disabled
  const valOf = (k: string): Cell => vals[k] ?? { high: "", low: "" };
  const changed = (k: string) => { const v = vals[k]; const b = base[k]; return !!v && (v.high !== "" || v.low !== "") && (!b || Number(v.high) !== b.high || Number(v.low) !== b.low); };
  const set = (k: string, f: "high" | "low", v: string) => setVals({ ...vals, [k]: { ...valOf(k), [f]: v } });

  const allKeys = useMemo(() => names.flatMap((n) => cities.filter((c) => sold(n.id, c)).map((c) => cell(n.id, c))), [names, cities, base]); // eslint-disable-line react-hooks/exhaustive-deps
  const rowKeys = (id: string) => cities.filter((c) => sold(id, c)).map((c) => cell(id, c));

  function copyPrev() { const n: Record<string, Cell> = {}; for (const k of allKeys) if (base[k]) n[k] = { high: String(base[k].high), low: String(base[k].low) }; push(n); }
  function fillAll() { const n = { ...vals }; for (const k of allKeys) n[k] = { high: fill.high || valOf(k).high, low: fill.low || valOf(k).low }; push(n); }
  function adjust() {
    const a = Number(step.amount); if (!a || selected.length === 0) return;
    const n = { ...vals };
    for (const id of selected) for (const k of rowKeys(id)) {
      const cur = { high: Number(valOf(k).high || base[k]?.high), low: Number(valOf(k).low || base[k]?.low) };
      const f = (x: number) => Math.round(step.kind === "percent" ? x * (1 + (step.dir * a) / 100) : x + step.dir * a);
      n[k] = { high: String(f(cur.high)), low: String(f(cur.low)) };
    }
    push(n);
  }

  function items() {
    return allKeys.filter(changed).map((k) => { const [t, g, a] = k.split("|"); return { tradeNameId: t, governorateId: g, areaId: a || null, high: Number(vals[k].high), low: Number(vals[k].low) }; });
  }
  async function toReview() {
    setErr("");
    const it = items(); if (!it.length) return setErr("لا توجد تغييرات");
    if (sources.length === 0) return setErr("اختر مصدرًا واحدًا على الأقل");
    const r = await call<Review>("POST", "/prices/bulk/review", { date: mode === "day" ? date : to, sourceIds: sources, items: it });
    if (!r.ok) return setErr(msg(r.data.error));
    setReview(r.data as Review);
  }
  async function save() {
    setBusy(true); setErr("");
    const it = items();
    const r = mode === "day"
      ? await call<{ created: number; replaced: number }>("POST", "/prices/bulk", { date, sourceIds: sources, items: it })
      : await call<{ created: number; replaced: number; skipped: number }>("POST", "/prices/bulk/range", { from: date, to, sourceIds: sources, onConflict: conflict, items: it });
    setBusy(false);
    if (!r.ok) { setReview(null); return setErr(msg(r.data.error)); }
    setReview(null); setDone(`تم الحفظ: ${(r.data as { created: number }).created} جديد، ${(r.data as { replaced: number }).replaced} مستبدل. سُجّل في سجل النشاط.`);
    await load();
  }

  const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 rounded-md bg-surface p-4 shadow-card">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold">المنتج *<select className={sel} value={productId} onChange={(e) => setProductId(e.target.value)}><option value="" />{lookups.products.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">الشركة<select className={sel} value={producerId} onChange={(e) => setProducerId(e.target.value)}><option value="">كل الشركات</option>{lookups.producers.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
          <fieldset><legend className="mb-1 text-sm font-semibold">المصدر (للدفعة كلها) *</legend><div className="flex flex-wrap gap-2">{lookups.sources.filter((s) => s.active).map((s) => <label key={s.id} className={`cursor-pointer rounded-pill px-3 py-1 text-sm ${sources.includes(s.id) ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}><input type="checkbox" className="sr-only" checked={sources.includes(s.id)} onChange={() => setSources(sources.includes(s.id) ? sources.filter((x) => x !== s.id) : [...sources, s.id])} />{s.name.ar}</label>)}</div></fieldset>
        </div>
        <fieldset><legend className="mb-1 text-sm font-semibold">المدن * (ومنطقة إدارية اختيارية لكل مدينة)</legend>
          <div className="flex flex-wrap gap-2">
            {lookups.governorates.filter((g) => g.active).map((g) => { const on = cities.filter((c) => c.governorateId === g.id); return (
              <span key={g.id} className="flex items-center gap-1">
                <button type="button" onClick={() => setCities(on.length ? cities.filter((c) => c.governorateId !== g.id) : [...cities, { governorateId: g.id, areaId: "" }])} className={`rounded-pill px-3 py-1 text-sm ${on.length ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{g.name.ar}</button>
                {on.length > 0 && lookups.areas.some((a) => a.governorateId === g.id && a.active) && (
                  <select aria-label={`منطقة ${g.name.ar}`} className="rounded-sm border border-border-strong px-1 text-sm" value={on[0].areaId} onChange={(e) => setCities(cities.map((c) => (c.governorateId === g.id ? { ...c, areaId: e.target.value } : c)))}><option value="">كل المدينة</option>{lookups.areas.filter((a) => a.governorateId === g.id && a.active).map((a) => <option key={a.id} value={a.id}>{a.name.ar}</option>)}</select>)}
              </span>); })}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex gap-2" role="tablist">{(["day", "range"] as const).map((m) => <button key={m} role="tab" aria-selected={mode === m} type="button" onClick={() => setMode(m)} className={`rounded-pill px-4 py-1 text-sm ${mode === m ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{m === "day" ? "يوم واحد" : "نطاق أيام (سعر ثابت)"}</button>)}</div>
          <label className="grid gap-1 text-xs">{mode === "day" ? "اليوم" : "من"}<input type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className={sel} /></label>
          {mode === "range" && <><label className="grid gap-1 text-xs">إلى<input type="date" max={today} min={date} value={to} onChange={(e) => setTo(e.target.value)} className={sel} /></label>
            <label className="flex gap-1 text-sm"><input type="radio" checked={conflict === "replace"} onChange={() => setConflict("replace")} />استبدال</label><label className="flex gap-1 text-sm"><input type="radio" checked={conflict === "skip"} onChange={() => setConflict("skip")} />تخطي</label></>}
          <button type="button" onClick={load} className="min-h-11 rounded-md bg-brand-700 px-5 font-semibold text-on-dark">تحميل الجدول</button>
        </div>
      </div>

      {err && <p role="alert" className="rounded-sm bg-danger-tint p-3 text-danger">{err}</p>}
      {done && <p role="status" className="rounded-sm bg-success-tint p-3 text-success">{done}</p>}

      {names.length > 0 && (
        <>
          <div className="flex flex-wrap items-end gap-3 rounded-md bg-surface p-3 shadow-card text-sm">
            <button type="button" onClick={copyPrev} className="min-h-9 rounded-sm bg-brand-100 px-3">نسخ آخر سعر</button>
            <span className="flex items-end gap-1"><input aria-label="أعلى" placeholder="أعلى" dir="ltr" className={input} value={fill.high} onChange={(e) => setFill({ ...fill, high: e.target.value })} /><input aria-label="أدنى" placeholder="أدنى" dir="ltr" className={input} value={fill.low} onChange={(e) => setFill({ ...fill, low: e.target.value })} /><button type="button" onClick={fillAll} className="min-h-9 rounded-sm bg-brand-100 px-3">تعبئة الكل</button></span>
            <span className="flex items-end gap-1"><select aria-label="الاتجاه" className="min-h-9 rounded-sm border-2 border-border-strong px-1" value={step.dir} onChange={(e) => setStep({ ...step, dir: Number(e.target.value) })}><option value={1}>زيادة</option><option value={-1}>خفض</option></select><input aria-label="القيمة" dir="ltr" placeholder="القيمة" className={input} value={step.amount} onChange={(e) => setStep({ ...step, amount: e.target.value })} /><select aria-label="النوع" className="min-h-9 rounded-sm border-2 border-border-strong px-1" value={step.kind} onChange={(e) => setStep({ ...step, kind: e.target.value as "amount" | "percent" })}><option value="amount">مبلغ</option><option value="percent">٪</option></select><button type="button" onClick={adjust} className="min-h-9 rounded-sm bg-brand-100 px-3">طبّق على المحدد ({selected.length})</button></span>
            <button type="button" disabled={!history.length} onClick={() => { setVals(history.at(-1)!); setHistory(history.slice(0, -1)); }} className="min-h-9 rounded-sm bg-neutral-100 px-3 disabled:opacity-40">تراجع</button>
            <button type="button" disabled title="صيغة الملف قيد التحديد" className="min-h-9 rounded-sm bg-neutral-100 px-3 opacity-50">استيراد Excel (قريبًا)</button>
          </div>
          <div className="overflow-x-auto rounded-md bg-surface shadow-card">
            <table className="w-full text-sm">
              <thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2" /><th className="p-2 text-start">الاسم التجاري</th>{cities.map((c) => <th key={cityKey(c)} colSpan={2} className="border-s border-border p-2 text-center">{label(c)}<div className="text-xs font-normal">أعلى / أدنى</div></th>)}</tr></thead>
              <tbody>{names.map((n) => (
                <tr key={n.id} className="border-t border-border">
                  <td className="p-2"><input type="checkbox" aria-label={`تحديد ${n.name.ar}`} checked={selected.includes(n.id)} onChange={() => setSelected(selected.includes(n.id) ? selected.filter((x) => x !== n.id) : [...selected, n.id])} /></td>
                  <td className="p-2 font-semibold">{n.name.ar}</td>
                  {cities.map((c) => { const k = cell(n.id, c), ok = sold(n.id, c), ch = changed(k), b = base[k]; return (["high", "low"] as const).map((f) => (
                    <td key={`${k}-${f}`} className={`p-1 ${f === "high" ? "border-s border-border" : ""} ${ch ? "bg-accent-tint" : ""} ${ok ? "" : "bg-neutral-100"}`}>
                      <input disabled={!ok} dir="ltr" inputMode="decimal" aria-label={`${n.name.ar} ${label(c)} ${f === "high" ? "أعلى" : "أدنى"}`} placeholder={ok ? String(b[f]) : "—"} value={valOf(k)[f]} onChange={(e) => set(k, f, e.target.value)} className={`${input} w-20 disabled:opacity-40`} />
                      {ch && b && <div className="num text-xs text-ink-muted line-through">{b[f]}</div>}
                    </td>)); })}
                </tr>))}</tbody>
            </table>
          </div>
          <div className="flex items-center gap-3"><button type="button" onClick={toReview} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover">مراجعة قبل الحفظ ({items().length})</button></div>
        </>
      )}

      {review && (
        <Modal open onClose={() => setReview(null)} title="مراجعة التغييرات قبل الحفظ" wide>
          <table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2 text-start">الاسم</th><th className="p-2 text-start">المدينة</th><th className="p-2 text-start">قبل</th><th className="p-2 text-start">بعد</th><th className="p-2 text-start">الفرق</th></tr></thead>
            <tbody>{review.rows.map((r) => (
              <tr key={key(r.tradeNameId, r.governorateId, r.areaId)} className={`border-t border-border ${r.warn ? "bg-warning-tint" : ""}`}>
                <td className="p-2">{r.name.ar}</td><td className="p-2">{label({ governorateId: r.governorateId, areaId: r.areaId ?? "" })}</td>
                <td className="num p-2">{r.beforeLow !== null ? `${r.beforeLow} - ${r.beforeHigh}` : "—"}</td><td className="num p-2 font-semibold">{r.afterLow} - {r.afterHigh}</td>
                <td className="num p-2">{r.diff === null ? "جديد" : `${r.diff > 0 ? "+" : ""}${r.diff} (${r.pct}%)`}{r.warn && <span className="ms-2 text-warning">⚠ أكثر من 10%</span>}</td>
              </tr>))}</tbody></table>
          {review.warnings > 0 && <p className="mt-3 rounded-sm bg-warning-tint p-3 text-sm text-warning">⚠ {review.warnings} صفوف تغيّر سعرها أكثر من 10% عن السعر السابق. راجعها قبل الحفظ.</p>}
          <p className="mt-3 text-sm text-ink-muted">كل تغيير يُسجَّل في سجل النشاط باسم المستخدم، والقيم القديمة تبقى في سجل التعديلات.</p>
          <div className="mt-4 flex gap-3"><button disabled={busy} onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink disabled:opacity-60">تأكيد وحفظ</button><button onClick={() => setReview(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">رجوع</button></div>
        </Modal>)}
    </div>
  );
}
