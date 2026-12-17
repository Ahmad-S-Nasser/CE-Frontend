"use client";
import { useEffect, useState } from "react";
import { call, msg } from "./api";
import Modal from "./Modal";

type L = { ar: string; en: string };
export type Lookups = {
  governorates: { id: string; name: L }[];
  areas: { id: string; governorateId: string; name: L; active: boolean }[];
  producers: { id: string; name: L; logoUrl?: string | null }[];
  products: { id: string; name: L }[];
};
type Place = { governorateId: string; areaId: string | null };
type Item = { id: string; productId: string; name: L; grade: string | null; strength: number | null; active: boolean; places: Place[]; pricedPlaces: Place[]; hasHistory: boolean };
type Form = { id: string | null; ar: string; en: string; productId: string; grade: string; strength: string };

const input = "box-border min-h-11 w-full min-w-0 rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
const small = "min-h-9 rounded-sm border border-border-strong px-3 text-sm font-semibold hover:bg-neutral-100";
const key = (p: Place) => `${p.governorateId}|${p.areaId ?? ""}`;

export default function CompanyProducts({ lookups, rights }: { lookups: Lookups; rights: { add: boolean; remove: boolean; places: boolean; stop: boolean; areas: boolean } }) {
  const [producer, setProducer] = useState(lookups.producers[0]?.id ?? "");
  const [items, setItems] = useState<Item[] | null>(null);
  const [tick, setTick] = useState(0);
  const [form, setForm] = useState<Form | null>(null);
  const [placing, setPlacing] = useState<Item | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [err, setErr] = useState("");
  const [areas, setAreas] = useState(lookups.areas);
  const [adding, setAdding] = useState<{ gov: string; ar: string; en: string } | null>(null);

  useEffect(() => {
    let dead = false;
    void call<{ items: Item[] }>("GET", `/trade-names?producer=${encodeURIComponent(producer)}`).then((r) => {
      if (dead) return;
      setItems(r.ok ? r.data.items : []);
      if (!r.ok) setErr(msg(r.data.error));
    });
    return () => { dead = true; };
  }, [producer, tick]);
  const reload = () => setTick((t) => t + 1);

  const product = (id: string) => lookups.products.find((p) => p.id === id)?.name.ar ?? "";
  // what the map counts: every place with a link or a price
  const all = (i: Item) => new Set([...i.places, ...i.pricedPlaces].map(key));
  const govCount = (i: Item) => new Set([...i.places, ...i.pricedPlaces].map((p) => p.governorateId)).size;
  const onMap = (items ?? []).filter((i) => i.active && all(i).size > 0);
  const govTotal = new Set(onMap.flatMap((i) => [...i.places, ...i.pricedPlaces].map((p) => p.governorateId))).size;

  async function save() {
    if (!form) return;
    const body = { producerId: producer, productId: form.productId, name: { ar: form.ar, en: form.en }, grade: form.grade, strength: form.strength ? Number(form.strength) : null };
    const r = form.id ? await call("PUT", `/trade-names/${form.id}`, body) : await call("POST", "/trade-names", body);
    if (!r.ok) return setErr(msg(r.data.error));
    setForm(null); reload();
  }
  async function savePlaces() {
    if (!placing) return;
    const places = [...picked].map((k) => { const [governorateId, areaId] = k.split("|"); return { governorateId, areaId: areaId || null }; });
    const r = await call("PUT", `/trade-names/${placing.id}/places`, { places });
    if (!r.ok) return setErr(msg(r.data.error));
    setPlacing(null); reload();
  }
  async function addArea() {
    if (!adding) return;
    const name = { ar: adding.ar.trim(), en: adding.en.trim() };
    if (areas.some((a) => a.governorateId === adding.gov && a.name.ar.trim() === name.ar)) return setErr("هذه المنطقة مضافة بالفعل في المحافظة");
    const r = await call<{ id: string }>("POST", "/areas", { name, governorateId: adding.gov });
    if (!r.ok) return setErr(msg(r.data.error));
    setAreas((l) => [...l, { id: r.data.id, governorateId: adding.gov, name, active: true }]);
    flip(`${adding.gov}|${r.data.id}`); // a new area is added to sell in it, so it starts ticked
    setAdding(null); setErr("");
  }
  async function toggleActive(i: Item) {
    const r = await call("POST", `/tradeNames/${i.id}/${i.active ? "stop" : "reactivate"}`, i.active ? { cascade: false } : undefined);
    if (!r.ok) alert(msg(r.data.error)); else reload();
  }
  async function remove(i: Item) {
    if (!confirm(`حذف «${i.name.ar}» وأماكن بيعه نهائيًا؟`)) return;
    const r = await call("DELETE", `/trade-names/${i.id}`);
    if (!r.ok) alert(msg(r.data.error)); else reload();
  }
  const openPlaces = (i: Item) => { setErr(""); setAdding(null); setPlacing(i); setPicked(new Set(i.places.map(key))); };
  const flip = (k: string) => setPicked((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const locked = new Set((placing?.pricedPlaces ?? []).map(key));

  const box = (p: Place, label: string) => (
    <label key={key(p)} className="flex min-h-9 items-center gap-2 text-sm">
      <input type="checkbox" className="size-5 accent-brand-700" checked={picked.has(key(p)) || locked.has(key(p))} disabled={locked.has(key(p))} onChange={() => flip(key(p))} />
      {label}{locked.has(key(p)) && <span className="rounded-pill bg-trend-up-tint px-2 text-xs text-trend-up">له أسعار</span>}
    </label>
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-4 rounded-md bg-surface p-4 shadow-card">
        <label className="grid min-w-64 gap-1 text-sm font-semibold">الشركة
          <select className={input} value={producer} onChange={(e) => { setItems(null); setErr(""); setProducer(e.target.value); }}>{lookups.producers.map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select>
        </label>
        {items && <p className="pb-2 text-sm">كل المنتجات <b className="num">{items.length}</b> · على الخريطة <b className="num">{onMap.length}</b> منتج في <b className="num">{govTotal}</b> محافظة</p>}
        {rights.add && <button type="button" onClick={() => { setErr(""); setForm({ id: null, ar: "", en: "", productId: lookups.products[0]?.id ?? "", grade: "", strength: "" }); }} className="ms-auto min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">+ إضافة منتج</button>}
      </div>
      {err && !form && !placing && <p role="alert" className="text-danger">{err}</p>}

      <div className="overflow-x-auto rounded-md bg-surface shadow-card">
        <table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted">{["المنتج (الاسم التجاري)", "النوع", "الدرجة / الرتبة", "أماكن البيع", "الحالة", "الإجراءات"].map((h) => <th key={h} scope="col" className="p-3 text-start font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {(items ?? []).map((i) => (
              <tr key={i.id} className="border-t border-border">
                <td className="p-3 font-semibold">{i.name.ar}<span className="block text-xs font-normal text-ink-muted" dir="ltr">{i.name.en}</span></td>
                <td className="p-3">{product(i.productId)}</td>
                <td className="num p-3">{[i.grade, i.strength].filter(Boolean).join(" · ") || "—"}</td>
                <td className="p-3">{govCount(i) === 0 ? <span className="rounded-pill bg-warning-tint px-2 py-0.5 text-xs">لا يظهر على الخريطة</span> : <><b className="num">{govCount(i)}</b> محافظة</>}</td>
                <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${i.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{i.active ? "نشط" : "متوقف"}</span></td>
                <td className="p-3"><div className="flex flex-wrap gap-2">
                  {rights.places && <button type="button" className={small} onClick={() => openPlaces(i)}>أماكن البيع</button>}
                  {rights.add && <button type="button" className={small} onClick={() => { setErr(""); setForm({ id: i.id, ar: i.name.ar, en: i.name.en, productId: i.productId, grade: i.grade ?? "", strength: i.strength?.toString() ?? "" }); }}>تعديل</button>}
                  {rights.stop && <button type="button" className={small} onClick={() => toggleActive(i)}>{i.active ? "إيقاف" : "تفعيل"}</button>}
                  {rights.remove && !i.hasHistory && <button type="button" className={`${small} text-danger`} onClick={() => remove(i)}>حذف</button>}
                </div></td>
              </tr>
            ))}
            {items === null && <tr><td colSpan={6} className="p-6 text-center text-ink-muted">جارٍ التحميل...</td></tr>}
            {items?.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-muted">لا توجد منتجات لهذه الشركة</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "تعديل منتج" : "إضافة منتج"}>
        {form && <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">الاسم بالعربية *<input className={input} value={form.ar} onChange={(e) => setForm({ ...form, ar: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-semibold">الاسم بالإنجليزية *<input className={input} dir="ltr" value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-semibold">نوع الأسمنت *<select className={input} value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>{lookups.products.map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm font-semibold">الدرجة<input className={input} dir="ltr" placeholder="CEM II" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} /></label>
            <label className="grid gap-1 text-sm font-semibold">الرتبة<input className={input} dir="ltr" type="number" step="0.1" placeholder="42.5" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} /></label>
          </div>
          {err && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button type="button" onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink">حفظ</button><button type="button" onClick={() => setForm(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>}
      </Modal>

      <Modal wide open={!!placing} onClose={() => setPlacing(null)} title={`أماكن بيع ${placing?.name.ar ?? ""}`}>
        {placing && <div className="grid gap-3">
          <p className="text-sm text-ink-muted">علّم المحافظة إذا كان المنتج يُباع فيها عمومًا، أو علّم مناطق إدارية بعينها فقط. كل علامة مستقلة عن الأخرى.</p>
          <div className="flex gap-2">
            <button type="button" className={small} onClick={() => setPicked((s) => new Set([...s, ...lookups.governorates.map((g) => `${g.id}|`)]))}>كل المحافظات</button>
            <button type="button" className={small} onClick={() => setPicked(new Set())}>إلغاء الكل</button>
          </div>
          <div className="grid max-h-[50vh] items-start gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {lookups.governorates.map((g) => {
              const mine = areas.filter((a) => a.governorateId === g.id && (a.active || picked.has(`${g.id}|${a.id}`)));
              return (
                <div key={g.id} role="group" aria-label={g.name.ar} className="rounded-sm border border-border p-2">
                  <div className="font-semibold">{box({ governorateId: g.id, areaId: null }, g.name.ar)}</div>
                  {mine.length > 0 && <div className="ms-3 border-s-2 border-border ps-3">{mine.map((a) => box({ governorateId: g.id, areaId: a.id }, a.name.ar))}</div>}
                  {rights.areas && (adding?.gov === g.id ? (
                    <form className="mt-1 grid gap-2" onSubmit={(e) => { e.preventDefault(); void addArea(); }}>
                      <input autoFocus className={input} aria-label="اسم المنطقة بالعربية" placeholder="اسم المنطقة بالعربية" value={adding.ar} onChange={(e) => setAdding({ ...adding, ar: e.target.value })} />
                      <input className={input} dir="ltr" aria-label="Area name in English" placeholder="Area name in English" value={adding.en} onChange={(e) => setAdding({ ...adding, en: e.target.value })} />
                      <div className="flex gap-2"><button type="submit" className={small}>إضافة</button><button type="button" className={small} onClick={() => { setAdding(null); setErr(""); }}>إلغاء</button></div>
                      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
                    </form>
                  ) : <button type="button" className="min-h-9 text-sm font-semibold text-brand-700 hover:underline" onClick={() => { setErr(""); setAdding({ gov: g.id, ar: "", en: "" }); }}>+ منطقة إدارية</button>)}
                </div>
              );
            })}
          </div>
          {err && !adding && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button type="button" onClick={savePlaces} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink">حفظ</button><button type="button" onClick={() => setPlacing(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>}
      </Modal>
    </div>
  );
}
