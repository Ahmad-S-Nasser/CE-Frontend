"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { L, Lookups } from "@/lib/admin";
import { call, msg } from "./api";
import Modal from "./Modal";
import RangeCalendar, { eachDay } from "./RangeCalendar";

export type Row = {
  tradeNameId: string; name: L; productId: string; product: L; producerId: string; producer: L;
  governorateId: string; governorate: L; areaId: string | null; area: L | null; high: number; low: number; date: string; active: boolean;
};
type Combo = { governorateId: string; areaId: string | null };

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (s: string, n: number) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return iso(d); };

function UpdateDialog({ row, lookups, today, onClose, onDone }: { row: Row; lookups: Lookups; today: string; onClose: () => void; onDone: () => void }) {
  const [mode, setMode] = useState<"day" | "range">("day");
  const [from, setFrom] = useState(today), [to, setTo] = useState(today);
  const [high, setHigh] = useState(String(row.high)), [low, setLow] = useState(String(row.low));
  const [sources, setSources] = useState<string[]>([]);
  const [conflict, setConflict] = useState<"replace" | "skip">("replace");
  const [dots, setDots] = useState<Set<string>>(new Set());
  const [combos, setCombos] = useState<Combo[]>([]);
  const [others, setOthers] = useState<string[]>([]);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);

  useEffect(() => {
    const q = `tradeNameId=${row.tradeNameId}&governorateId=${row.governorateId}${row.areaId ? `&areaId=${row.areaId}` : ""}`;
    call<string[]>("GET", `/prices/days?${q}&from=${addDays(today, -62)}&to=${today}`).then((r) => r.ok && setDots(new Set(r.data as unknown as string[])));
    call<Combo[]>("GET", `/prices/combos?tradeNameId=${row.tradeNameId}`).then((r) => r.ok && setCombos((r.data as unknown as Combo[]).filter((c) => !(c.governorateId === row.governorateId && (c.areaId ?? null) === (row.areaId ?? null)))));
  }, [row, today]);

  const days = useMemo(() => (mode === "day" ? [from] : eachDay(from, to || from)), [mode, from, to]);
  const replaced = days.filter((d) => dots.has(d)).length;
  const gname = (id: string) => lookups.governorates.find((g) => g.id === id)?.name.ar ?? id;
  const aname = (id: string | null) => (id ? lookups.areas.find((a) => a.id === id)?.name.ar : null);
  const chip = (label: string, f: string, t: string) => <button type="button" key={label} onClick={() => { setMode("range"); setFrom(f); setTo(t); }} className="rounded-pill bg-brand-100 px-3 py-1 text-sm hover:bg-brand-300">{label}</button>;

  async function submit() {
    setErr(""); setBusy(true);
    const applyTo = others.map((k) => { const [g, a] = k.split("|"); return { governorateId: g, areaId: a || null }; });
    const r = await call("POST", "/prices/update", { tradeNameId: row.tradeNameId, governorateId: row.governorateId, areaId: row.areaId, from, to: mode === "range" ? to || from : from, high: Number(high), low: Number(low), sourceIds: sources, onConflict: conflict, applyTo });
    setBusy(false);
    if (!r.ok) return setErr(msg(r.data.error));
    onDone();
  }

  return (
    <Modal open onClose={onClose} title={`تحديث سعر ${row.name.ar} في ${row.governorate.ar}${row.area ? ` — ${row.area.ar}` : ""}`} wide>
      <p className="mb-4 text-sm text-ink-muted">طبّق السعر الجديد على يوم واحد أو على نطاق أيام</p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1 text-sm font-semibold">أعلى سعر *<input className={input} inputMode="decimal" dir="ltr" value={high} onChange={(e) => setHigh(e.target.value)} /></label>
            <label className="grid gap-1 text-sm font-semibold">أدنى سعر *<input className={input} inputMode="decimal" dir="ltr" value={low} onChange={(e) => setLow(e.target.value)} /></label>
          </div>
          <fieldset><legend className="mb-1 text-sm font-semibold">المصدر *</legend>
            <div className="flex flex-wrap gap-2">{lookups.sources.filter((s) => s.active).map((s) => (
              <label key={s.id} className={`cursor-pointer rounded-pill px-3 py-1 text-sm ${sources.includes(s.id) ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>
                <input type="checkbox" className="sr-only" checked={sources.includes(s.id)} onChange={() => setSources(sources.includes(s.id) ? sources.filter((x) => x !== s.id) : [...sources, s.id])} />{s.name.ar}
              </label>))}</div>
          </fieldset>
          {combos.length > 0 && (
            <fieldset><legend className="mb-1 text-sm font-semibold">تطبيق على مدن أو مناطق أخرى لنفس الاسم التجاري (اختياري)</legend>
              <div className="flex flex-wrap gap-2">{combos.map((c) => { const k = `${c.governorateId}|${c.areaId ?? ""}`; return (
                <label key={k} className="flex cursor-pointer items-center gap-1 rounded-pill bg-neutral-100 px-3 py-1 text-sm"><input type="checkbox" checked={others.includes(k)} onChange={() => setOthers(others.includes(k) ? others.filter((x) => x !== k) : [...others, k])} />{gname(c.governorateId)}{aname(c.areaId) ? ` — ${aname(c.areaId)}` : ""}</label>); })}</div>
            </fieldset>)}
          <fieldset><legend className="mb-1 text-sm font-semibold">إن وُجد سعر مسجّل في يوم من النطاق</legend>
            <label className="flex gap-2 text-sm"><input type="radio" checked={conflict === "replace"} onChange={() => setConflict("replace")} />استبدال (يُحفظ السعر القديم في سجل التعديلات)</label>
            <label className="flex gap-2 text-sm"><input type="radio" checked={conflict === "skip"} onChange={() => setConflict("skip")} />تخطي الأيام التي لها سعر</label>
          </fieldset>
        </div>
        <div>
          <div className="mb-3 flex gap-2" role="tablist">
            {(["day", "range"] as const).map((m) => <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => { setMode(m); if (m === "day") setTo(from); }} className={`rounded-pill px-4 py-1 text-sm ${mode === m ? "bg-brand-700 text-on-dark" : "bg-brand-100"}`}>{m === "day" ? "يوم واحد" : "نطاق أيام"}</button>)}
          </div>
          {mode === "range" && <div className="mb-3 flex flex-wrap gap-2">{chip("اليوم", today, today)}{chip("أمس", addDays(today, -1), addDays(today, -1))}{chip("آخر 3 أيام", addDays(today, -2), today)}{chip("آخر 7 أيام", addDays(today, -6), today)}{chip("هذا الشهر", today.slice(0, 8) + "01", today)}</div>}
          <RangeCalendar from={from} to={mode === "day" ? from : to} today={today} dots={dots} onChange={(f, t) => { setFrom(f); setTo(mode === "day" ? f : t); }} />
        </div>
      </div>
      <p className="mt-4 rounded-sm bg-warning-tint p-3 text-sm text-warning">⚠ سيُطبَّق السعر على {days.length} {days.length === 1 ? "يوم" : "أيام"}{others.length ? ` في ${others.length + 1} مواضع` : ""}. {conflict === "replace" ? `منها ${replaced} بها سعر سابق سيُستبدل، و${days.length - replaced} فارغ سيُملأ.` : `سيُتخطى ${replaced} يوم بها سعر، و${days.length - replaced} سيُملأ.`}</p>
      {err && <p role="alert" className="mt-3 text-danger">{err}</p>}
      <div className="mt-4 flex gap-3"><button disabled={busy} onClick={submit} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">تحديث السعر لـ {days.length} {days.length === 1 ? "يوم" : "أيام"}</button><button onClick={onClose} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
    </Modal>
  );
}

type Hist = { id: string; date: string; high: number; low: number; deleted: boolean; updatedAt: string; edits: { high: number; low: number }[] };
function HistoryDialog({ row, canEdit, canDelete, onClose }: { row: Row; canEdit: boolean; canDelete: boolean; onClose: () => void }) {
  const [items, setItems] = useState<Hist[]>([]);
  const [showDeleted, setShowDeleted] = useState(false);
  const [editing, setEditing] = useState<string | null>(null), [h, setH] = useState(""), [l, setL] = useState(""), [err, setErr] = useState("");
  const q = `tradeNameId=${row.tradeNameId}&governorateId=${row.governorateId}${row.areaId ? `&areaId=${row.areaId}` : ""}&includeDeleted=${showDeleted}`;
  const load = () => call<Hist[]>("GET", `/prices/history?${q}`).then((r) => r.ok && setItems(r.data as unknown as Hist[]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [showDeleted]);
  async function save(id: string) { const r = await call("PUT", `/prices/history/${id}`, { tradeNameId: row.tradeNameId, governorateId: row.governorateId, areaId: row.areaId, high: Number(h), low: Number(l) }); if (!r.ok) return setErr(msg(r.data.error)); setEditing(null); setErr(""); load(); }
  async function del(id: string) { if (!confirm("حذف سعر هذا اليوم؟ يمكن إظهاره لاحقًا من «إظهار الأيام المحذوفة».")) return; const r = await call("DELETE", `/prices/history/${id}`); if (!r.ok) return setErr(msg(r.data.error)); load(); }
  return (
    <Modal open onClose={onClose} title={`سجل أسعار ${row.name.ar} — ${row.governorate.ar}${row.area ? ` — ${row.area.ar}` : ""}`}>
      <label className="mb-3 flex gap-2 text-sm"><input type="checkbox" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} />إظهار الأيام المحذوفة</label>
      {err && <p role="alert" className="mb-2 text-danger">{err}</p>}
      <table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-2 text-start">اليوم</th><th className="p-2 text-start">أعلى</th><th className="p-2 text-start">أدنى</th><th className="p-2 text-start">تعديلات</th><th /></tr></thead>
        <tbody>{items.map((i) => (
          <tr key={i.id} className={`border-t border-border ${i.deleted ? "opacity-50" : ""}`}>
            <td className="num p-2">{i.date}</td>
            {editing === i.id ? <><td className="p-2"><input className={input} dir="ltr" value={h} onChange={(e) => setH(e.target.value)} /></td><td className="p-2"><input className={input} dir="ltr" value={l} onChange={(e) => setL(e.target.value)} /></td></> : <><td className="num p-2">{i.high}</td><td className="num p-2">{i.low}</td></>}
            <td className="p-2 text-xs text-ink-muted">{i.edits.length ? `${i.edits.length} (آخر قيمة: ${i.edits.at(-1)!.low}–${i.edits.at(-1)!.high})` : "—"}</td>
            <td className="whitespace-nowrap p-2">{i.deleted ? "محذوف" : editing === i.id ? <><button className="px-2 text-brand-700" onClick={() => save(i.id)}>حفظ</button><button className="px-2" onClick={() => setEditing(null)}>إلغاء</button></> : <>
              {canEdit && <button className="px-2 text-brand-700" onClick={() => { setEditing(i.id); setH(String(i.high)); setL(String(i.low)); }}>✎</button>}
              {canDelete && <button className="px-2 text-danger" onClick={() => del(i.id)}>🗑</button>}</>}</td>
          </tr>))}</tbody></table>
    </Modal>
  );
}

export default function PriceActions({ row, lookups, today, canManage, canStop, canEditHistory, canDeleteHistory }: { row: Row; lookups: Lookups; today: string; canManage: boolean; canStop: boolean; canEditHistory: boolean; canDeleteHistory: boolean }) {
  const router = useRouter();
  const [dlg, setDlg] = useState<null | "update" | "history" | "stop">(null);
  const [reason, setReason] = useState(""), [err, setErr] = useState("");
  const done = () => { setDlg(null); router.refresh(); };
  async function toggle() {
    if (row.active) return setDlg("stop");
    const r = await call("POST", `/tradeNames/${row.tradeNameId}/reactivate`); if (r.ok) router.refresh(); else alert(msg(r.data.error));
  }
  async function stop() { const r = await call("POST", `/tradeNames/${row.tradeNameId}/stop`, { from: today, reason, cascade: false }); if (!r.ok) return setErr(msg(r.data.error)); done(); }
  return (
    <div className="flex flex-wrap items-center gap-2 whitespace-nowrap">
      {canManage && row.active && <button onClick={() => setDlg("update")} className="rounded-sm bg-brand-700 px-3 py-1 text-sm text-on-dark hover:bg-brand-900">تحديث السعر</button>}
      <button onClick={() => setDlg("history")} title="السجل" aria-label="السجل" className="rounded-sm px-2 py-1 hover:bg-neutral-100">⏱</button>
      {canStop && <button onClick={toggle} className={`rounded-sm px-3 py-1 text-sm ${row.active ? "border border-border-strong hover:bg-neutral-100" : "bg-success-tint text-success"}`}>{row.active ? "إيقاف" : "إعادة تفعيل"}</button>}
      {dlg === "update" && <UpdateDialog row={row} lookups={lookups} today={today} onClose={() => setDlg(null)} onDone={done} />}
      {dlg === "history" && <HistoryDialog row={row} canEdit={canEditHistory} canDelete={canDeleteHistory} onClose={() => setDlg(null)} />}
      {dlg === "stop" && (
        <Modal open onClose={() => setDlg(null)} title={`إيقاف ${row.name.ar}`}>
          <p className="mb-3 text-sm">سيختفي من قوائم الإدخال ومن جدول الأسعار في الموقع، ويبقى في سجل الأسعار والتقارير للأيام التي كان فيها نشطًا. يمكن إعادة تفعيله في أي وقت.</p>
          <label className="grid gap-1 text-sm font-semibold">السبب (اختياري)<input className={input} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
          {err && <p role="alert" className="mt-2 text-danger">{err}</p>}
          <div className="mt-4 flex gap-3"><button onClick={stop} className="min-h-11 rounded-md bg-danger px-6 font-semibold text-on-dark">إيقاف</button><button onClick={() => setDlg(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </Modal>)}
    </div>
  );
}
