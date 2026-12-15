"use client";
import { useEffect, useMemo, useState } from "react";
import { call, msg } from "./api";

type L = { ar: string; en: string };
export type Lookups = {
  governorates: { id: string; name: L }[];
  areas: { id: string; governorateId: string; name: L }[];
  producers: { id: string; name: L; logoUrl?: string | null }[];
  products: { id: string; name: L }[];
};
type Item = { id: string; productId: string; producerId: string; name: L; grade?: string | null; strength?: number | null; active: boolean; linked: boolean; priced: boolean };

const sel = "box-border min-h-11 w-full min-w-0 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";

export default function AvailabilityEditor({ lookups, canManage }: { lookups: Lookups; canManage: boolean }) {
  const [gov, setGov] = useState(lookups.governorates[0]?.id ?? "");
  const [area, setArea] = useState("");
  const [items, setItems] = useState<Item[] | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [q, setQ] = useState("");
  const [state, setState] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const areas = useMemo(() => lookups.areas.filter((a) => a.governorateId === gov), [lookups.areas, gov]);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    let dead = false;
    void call<{ items: Item[] }>("GET", `/availability?governorate=${encodeURIComponent(gov)}${area ? `&area=${encodeURIComponent(area)}` : ""}`).then((r) => {
      if (dead) return;
      if (!r.ok) { setState({ kind: "err", text: msg(r.data.error) }); setItems([]); return; }
      setItems(r.data.items); setPicked(new Set(r.data.items.filter((i) => i.linked || i.priced).map((i) => i.id))); setSaved(new Set(r.data.items.filter((i) => i.linked).map((i) => i.id)));
    });
    return () => { dead = true; };
  }, [gov, area, tick]);
  const go = (g: string, a: string) => { setItems(null); setState(null); setGov(g); setArea(a); };

  const byProducer = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = (items ?? []).filter((i) => !t || `${i.name.ar} ${i.name.en}`.toLowerCase().includes(t));
    return lookups.producers.map((p) => ({ p, rows: list.filter((i) => i.producerId === p.id) })).filter((g) => g.rows.length > 0);
  }, [items, q, lookups.producers]);
  const productName = (id: string) => lookups.products.find((p) => p.id === id)?.name.ar ?? "";

  const mine = [...picked].filter((id) => !items?.find((i) => i.id === id)?.priced);
  const dirty = items !== null && (mine.length !== saved.size || mine.some((x) => !saved.has(x)));
  const toggle = (i: Item) => {
    if (!canManage || i.priced) return;
    setPicked((s) => { const n = new Set(s); if (n.has(i.id)) n.delete(i.id); else n.add(i.id); return n; });
  };
  const setGroup = (rows: Item[], on: boolean) => {
    if (!canManage) return;
    setPicked((s) => { const n = new Set(s); rows.forEach((r) => { if (on) n.add(r.id); else if (!r.priced) n.delete(r.id); }); return n; });
  };

  async function save() {
    setBusy(true); setState(null);
    const ids = mine;
    const r = await call<{ added: number; removed: number }>("PUT", "/availability", { governorateId: gov, areaId: area || null, tradeNameIds: ids });
    setBusy(false);
    if (!r.ok) { setState({ kind: "err", text: msg(r.data.error) }); return; }
    setState({ kind: "ok", text: `تم الحفظ — أُضيف ${r.data.added} وأُزيل ${r.data.removed}` });
    setTick((t) => t + 1);
    setState({ kind: "ok", text: `تم الحفظ — أُضيف ${r.data.added} وأُزيل ${r.data.removed}` });
  }

  const gName = lookups.governorates.find((g) => g.id === gov)?.name.ar;
  const aName = areas.find((a) => a.id === area)?.name.ar;

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(12.5rem,1fr))] items-end gap-x-4 gap-y-3 rounded-md bg-surface p-4 shadow-card">
        <label className="grid min-w-0 gap-1 text-sm font-semibold">المدينة
          <select value={gov} onChange={(e) => go(e.target.value, "")} className={sel}>{lookups.governorates.map((g) => <option key={g.id} value={g.id}>{g.name.ar}</option>)}</select>
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">المنطقة الإدارية
          <select value={area} onChange={(e) => go(gov, e.target.value)} className={sel}><option value="">كل المدينة (بدون منطقة)</option>{areas.map((a) => <option key={a.id} value={a.id}>{a.name.ar}</option>)}</select>
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">بحث
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="اسم تجاري..." className={sel} />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-surface p-4 shadow-card">
        <div className="text-sm"><b>{gName}{aName ? ` — ${aName}` : ""}</b> · <span className="num">{picked.size}</span> اسم تجاري متوفر{items && <span className="text-ink-muted"> من <span className="num">{items.length}</span></span>}</div>
        <div className="flex items-center gap-3">
          {state && <span role="status" className={`text-sm font-semibold ${state.kind === "ok" ? "text-trend-up" : "text-trend-down"}`}>{state.text}</span>}
          {canManage && <button onClick={save} disabled={busy || !dirty} className="min-h-11 rounded-md bg-brand-700 px-6 font-semibold text-on-dark hover:bg-brand-900 disabled:opacity-50">{busy ? "جارٍ الحفظ..." : "حفظ"}</button>}
        </div>
      </div>

      {items === null ? <p className="p-6 text-center text-ink-muted">جارٍ التحميل...</p> : byProducer.length === 0 ? <p className="p-6 text-center text-ink-muted">لا توجد نتائج</p> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {byProducer.map(({ p, rows }) => {
            const all = rows.every((r) => picked.has(r.id));
            return (
              <section key={p.id} className="rounded-md bg-surface p-4 shadow-card">
                <header className="mb-2 flex items-center gap-3">
                  {p.logoUrl ? <img src={p.logoUrl} alt="" className="size-10 rounded-sm object-contain" /> : <span className="grid size-10 place-items-center rounded-sm bg-brand-100 font-bold text-brand-700">{p.name.ar.slice(0, 1)}</span>}
                  <h2 className="flex-1 font-bold">{p.name.ar}</h2>
                  {canManage && <button type="button" onClick={() => setGroup(rows, !all)} className="rounded-sm border border-border-strong px-3 py-1 text-xs font-semibold hover:bg-brand-100">{all ? "إلغاء الكل" : "تحديد الكل"}</button>}
                </header>
                <ul className="grid gap-1">
                  {rows.map((i) => (
                    <li key={i.id}>
                      <label className={`flex min-h-11 items-center gap-3 rounded-sm px-2 text-sm ${canManage && !i.priced ? "cursor-pointer hover:bg-neutral-100" : ""}`}>
                        <input type="checkbox" checked={picked.has(i.id)} disabled={!canManage || i.priced} onChange={() => toggle(i)} className="size-5 accent-brand-700" />
                        <span className="flex-1">{i.name.ar}<span className="block text-xs text-ink-muted">{productName(i.productId)}{i.grade ? ` · ${i.grade}` : ""}{i.strength ? ` · ${i.strength}` : ""}</span></span>
                        {i.priced && <span className="rounded-pill bg-trend-up-tint px-2 py-0.5 text-xs font-semibold text-trend-up">له أسعار</span>}
                        {!i.active && <span className="rounded-pill bg-neutral-100 px-2 py-0.5 text-xs text-ink-muted">متوقف</span>}
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
