"use client";
import { useState } from "react";
import type { Lookups } from "@/lib/admin";
import { call, msg } from "./api";

type Cell = { high: string; low: string };
type City = { governorateId: string; areaId: string };
type Hist = { date: string; high: number; low: number };
const input = "box-border min-h-9 w-20 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm num";
const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";
const k = (d: string, c: City) => `${d}|${c.governorateId}|${c.areaId}`;
const addDays = (d: string, n: number) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

/** One trade name, a different price for each day x city (V2_Bulk_Days). */
export default function BulkDays({ lookups, today }: { lookups: Lookups; today: string }) {
  const [tn, setTn] = useState(""), [sources, setSources] = useState<string[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [from, setFrom] = useState(addDays(today, -6)), [to, setTo] = useState(today);
  const [days, setDays] = useState<string[]>([]), [base, setBase] = useState<Record<string, Hist>>({}), [vals, setVals] = useState<Record<string, Cell>>({});
  const [err, setErr] = useState(""), [done, setDone] = useState(""), [busy, setBusy] = useState(false), [loaded, setLoaded] = useState<City[]>([]);

  const label = (c: City) => `${lookups.governorates.find((g) => g.id === c.governorateId)?.name.ar}${c.areaId ? ` — ${lookups.areas.find((a) => a.id === c.areaId)?.name.ar}` : ""}`;
  const names = lookups.tradeNames.filter((t) => t.active);
  const val = (key: string): Cell => vals[key] ?? { high: "", low: "" };
  const changed = (key: string) => { const v = vals[key], b = base[key]; return !!v && (v.high !== "" || v.low !== "") && (!b || Number(v.high || b.high) !== b.high || Number(v.low || b.low) !== b.low); };

  async function load() {
    setErr(""); setDone("");
    if (!tn || cities.length === 0) return setErr("اختر الاسم التجاري ومدينة واحدة على الأقل");
    if (from > to || to > today) return setErr("نطاق التاريخ غير صالح");
    const list: string[] = []; for (let d = from; d <= to; d = addDays(d, 1)) list.push(d);
    if (list.length > 62) return setErr("النطاق أطول من 62 يومًا");
    const b: Record<string, Hist> = {};
    await Promise.all(cities.map(async (c) => {
      const r = await call<Hist[]>("GET", `/prices/history?tradeNameId=${tn}&governorateId=${c.governorateId}${c.areaId ? `&areaId=${c.areaId}` : ""}`);
      if (r.ok && Array.isArray(r.data)) for (const h of r.data) if (h.date >= from && h.date <= to) b[k(h.date, c)] = h;
    }));
    setDays(list.reverse()); setBase(b); setVals({}); setLoaded(cities);
  }

  async function save() {
    setErr(""); setDone("");
    if (sources.length === 0) return setErr("اختر مصدرًا واحدًا على الأقل");
    const items = days.flatMap((d) => loaded.map((c) => ({ key: k(d, c), d, c }))).filter((x) => changed(x.key)).map(({ key, d, c }) => ({
      date: d, governorateId: c.governorateId, areaId: c.areaId || null, high: Number(val(key).high || base[key]?.high), low: Number(val(key).low || base[key]?.low),
    }));
    if (!items.length) return setErr("لا توجد تغييرات");
    const repl = items.filter((i) => base[k(i.date, { governorateId: i.governorateId, areaId: i.areaId ?? "" })]).length;
    if (!confirm(`حفظ ${items.length} سعرًا: ${items.length - repl} جديد و${repl} استبدال؟ القيم القديمة تبقى في سجل التعديلات.`)) return;
    setBusy(true);
    const r = await call<{ created: number; replaced: number }>("POST", "/prices/bulk/days", { tradeNameId: tn, sourceIds: sources, items });
    setBusy(false);
    if (!r.ok) return setErr(msg(r.data.error));
    setDone(`تم الحفظ: ${r.data.created} جديد، ${r.data.replaced} مستبدل. سُجّل في سجل النشاط.`);
    await load();
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-3 rounded-md bg-surface p-4 shadow-card">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold">الاسم التجاري *<select className={sel} value={tn} onChange={(e) => setTn(e.target.value)}><option value="" />{names.map((t) => <option key={t.id} value={t.id}>{t.name.ar}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">من<input type="date" max={today} value={from} onChange={(e) => setFrom(e.target.value)} className={sel} /></label>
          <label className="grid gap-1 text-sm font-semibold">إلى<input type="date" max={today} min={from} value={to} onChange={(e) => setTo(e.target.value)} className={sel} /></label>
        </div>
        <fieldset><legend className="mb-1 text-sm font-semibold">المصدر *</legend><div className="flex flex-wrap gap-2">{lookups.sources.filter((s) => s.active).map((s) => <label key={s.id} className={`cursor-pointer rounded-pill px-3 py-1 text-sm ${sources.includes(s.id) ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}><input type="checkbox" className="sr-only" checked={sources.includes(s.id)} onChange={() => setSources(sources.includes(s.id) ? sources.filter((x) => x !== s.id) : [...sources, s.id])} />{s.name.ar}</label>)}</div></fieldset>
        <fieldset><legend className="mb-1 text-sm font-semibold">المدن * (ومنطقة إدارية اختيارية)</legend><div className="flex flex-wrap gap-2">
          {lookups.governorates.filter((g) => g.active).map((g) => { const on = cities.find((c) => c.governorateId === g.id); return (
            <span key={g.id} className="flex items-center gap-1">
              <button type="button" onClick={() => setCities(on ? cities.filter((c) => c.governorateId !== g.id) : [...cities, { governorateId: g.id, areaId: "" }])} className={`rounded-pill px-3 py-1 text-sm ${on ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{g.name.ar}</button>
              {on && lookups.areas.some((a) => a.governorateId === g.id && a.active) && <select aria-label={`منطقة ${g.name.ar}`} className="rounded-sm border border-border-strong px-1 text-sm" value={on.areaId} onChange={(e) => setCities(cities.map((c) => (c.governorateId === g.id ? { ...c, areaId: e.target.value } : c)))}><option value="">كل المدينة</option>{lookups.areas.filter((a) => a.governorateId === g.id && a.active).map((a) => <option key={a.id} value={a.id}>{a.name.ar}</option>)}</select>}
            </span>); })}</div></fieldset>
        <div><button type="button" onClick={load} className="min-h-11 rounded-md bg-brand-700 px-5 font-semibold text-on-dark">تحميل الجدول</button></div>
      </div>
      {err && <p role="alert" className="rounded-sm bg-danger-tint p-3 text-danger">{err}</p>}
      {done && <p role="status" className="rounded-sm bg-success-tint p-3 text-success">{done}</p>}
      {days.length > 0 && (<>
        <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2 text-start">اليوم</th>{loaded.map((c) => <th key={c.governorateId} colSpan={2} className="border-s border-border p-2 text-center">{label(c)}<div className="text-xs font-normal">أعلى / أدنى</div></th>)}</tr></thead>
          <tbody>{days.map((d) => <tr key={d} className="border-t border-border"><td className="num whitespace-nowrap p-2 font-semibold">{d}</td>
            {loaded.map((c) => { const key = k(d, c), b = base[key], ch = changed(key); return (["high", "low"] as const).map((f) => (
              <td key={`${key}-${f}`} className={`p-1 ${f === "high" ? "border-s border-border" : ""} ${ch ? "bg-accent-tint" : ""}`}>
                <input dir="ltr" inputMode="decimal" aria-label={`${d} ${label(c)} ${f === "high" ? "أعلى" : "أدنى"}`} placeholder={b ? String(b[f]) : "—"} value={val(key)[f]} onChange={(e) => setVals({ ...vals, [key]: { ...val(key), [f]: e.target.value } })} className={input} />
                {ch && b && <div className="num text-xs text-ink-muted line-through">{b[f]}</div>}
              </td>)); })}</tr>)}</tbody></table></div>
        <div><button type="button" disabled={busy} onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">حفظ التغييرات</button></div>
      </>)}
    </div>
  );
}
