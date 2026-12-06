"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lookups } from "@/lib/admin";
import { call, msg } from "./api";
import Modal from "./Modal";

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
type CityRow = { governorateId: string; areaId: string; high: string; low: string };

// "إضافة أسعار": product + company, repeatable trade names (AR/EN) x repeatable cities (city, optional area, high, low).
export default function AddPrices({ lookups }: { lookups: Lookups }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState(""), [producerId, setProducerId] = useState("");
  const [names, setNames] = useState([{ ar: "", en: "" }]);
  const [cities, setCities] = useState<CityRow[]>([{ governorateId: "", areaId: "", high: "", low: "" }]);
  const [sources, setSources] = useState<string[]>([]);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);

  async function submit() {
    setErr(""); setBusy(true);
    const r = await call("POST", "/prices/add", {
      productId, producerId, names, sourceIds: sources,
      cities: cities.map((c) => ({ tradeNameId: "", governorateId: c.governorateId, areaId: c.areaId || null, high: Number(c.high), low: Number(c.low) })),
    });
    setBusy(false);
    if (!r.ok) return setErr(msg(r.data.error));
    setOpen(false); router.refresh();
  }
  return (
    <>
      <button onClick={() => setOpen(true)} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">+ إضافة أسعار</button>
      <Modal open={open} onClose={() => setOpen(false)} title="إضافة أسعار" wide>
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">المنتج *<select className={input} value={productId} onChange={(e) => setProductId(e.target.value)}><option value="" />{lookups.products.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
            <label className="grid gap-1 text-sm font-semibold">الشركة *<select className={input} value={producerId} onChange={(e) => setProducerId(e.target.value)}><option value="" />{lookups.producers.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name.ar}</option>)}</select></label>
          </div>
          <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">الأسماء التجارية *</legend>
            {names.map((n, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <input className={input} placeholder="الاسم بالعربية" value={n.ar} onChange={(e) => setNames(names.map((x, j) => (j === i ? { ...x, ar: e.target.value } : x)))} />
                <input className={input} dir="ltr" placeholder="Name (English)" value={n.en} onChange={(e) => setNames(names.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)))} />
                {names.length > 1 && <button type="button" onClick={() => setNames(names.filter((_, j) => j !== i))} aria-label="حذف">🗑</button>}
              </div>))}
            <button type="button" onClick={() => setNames([...names, { ar: "", en: "" }])} className="justify-self-start text-sm text-brand-700 underline">+ اسم تجاري آخر</button>
          </fieldset>
          <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-semibold">المدن والأسعار (تُطبَّق على كل الأسماء أعلاه) *</legend>
            {cities.map((c, i) => (
              <div key={i} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_1fr_90px_90px_auto]">
                <select className={input} value={c.governorateId} aria-label="المدينة" onChange={(e) => setCities(cities.map((x, j) => (j === i ? { ...x, governorateId: e.target.value, areaId: "" } : x)))}><option value="">المدينة *</option>{lookups.governorates.filter((g) => g.active).map((g) => <option key={g.id} value={g.id}>{g.name.ar}</option>)}</select>
                <select className={input} value={c.areaId} aria-label="المنطقة الإدارية (اختياري)" onChange={(e) => setCities(cities.map((x, j) => (j === i ? { ...x, areaId: e.target.value } : x)))}><option value="">كل المدينة</option>{lookups.areas.filter((a) => a.active && a.governorateId === c.governorateId).map((a) => <option key={a.id} value={a.id}>{a.name.ar}</option>)}</select>
                <input className={input} dir="ltr" inputMode="decimal" placeholder="أعلى *" value={c.high} onChange={(e) => setCities(cities.map((x, j) => (j === i ? { ...x, high: e.target.value } : x)))} />
                <input className={input} dir="ltr" inputMode="decimal" placeholder="أدنى *" value={c.low} onChange={(e) => setCities(cities.map((x, j) => (j === i ? { ...x, low: e.target.value } : x)))} />
                {cities.length > 1 && <button type="button" onClick={() => setCities(cities.filter((_, j) => j !== i))} aria-label="حذف">🗑</button>}
              </div>))}
            <button type="button" onClick={() => setCities([...cities, { governorateId: "", areaId: "", high: "", low: "" }])} className="justify-self-start text-sm text-brand-700 underline">+ مدينة أخرى</button>
          </fieldset>
          <fieldset><legend className="mb-1 text-sm font-semibold">المصدر *</legend>
            <div className="flex flex-wrap gap-2">{lookups.sources.filter((s) => s.active).map((s) => (
              <label key={s.id} className={`cursor-pointer rounded-pill px-3 py-1 text-sm ${sources.includes(s.id) ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>
                <input type="checkbox" className="sr-only" checked={sources.includes(s.id)} onChange={() => setSources(sources.includes(s.id) ? sources.filter((x) => x !== s.id) : [...sources, s.id])} />{s.name.ar}</label>))}</div>
          </fieldset>
          {err && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button disabled={busy} onClick={submit} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">حفظ</button><button onClick={() => setOpen(false)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>
      </Modal>
    </>
  );
}
