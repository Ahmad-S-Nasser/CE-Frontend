"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { L } from "@/lib/admin";
import { call, msg } from "./api";
import Modal from "./Modal";

type Item = { id: string; name: L; active: boolean; governorateId?: string; extra?: string };
const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

/** Simple lookup list (cities, areas, sources, products): add / rename / stop / reactivate. Stopped items stay in history. */
export default function LookupManager({ route, noun, items, governorates, canManage, canStop, canCreate = true, stopCascade = false, extraHeader }: {
  route: string; noun: string; items: Item[]; governorates?: { id: string; name: L }[]; canManage: boolean; canStop: boolean; canCreate?: boolean; stopCascade?: boolean; extraHeader?: string;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState<null | Item | "new">(null);
  const [stopping, setStopping] = useState<Item | null>(null);
  const [ar, setAr] = useState(""), [en, setEn] = useState(""), [gov, setGov] = useState(""), [err, setErr] = useState("");
  const [reason, setReason] = useState(""), [cascade, setCascade] = useState(true);
  const gname = (id?: string) => governorates?.find((g) => g.id === id)?.name.ar ?? "";
  const open = (i: Item | "new") => { setEdit(i); setErr(""); setAr(i === "new" ? "" : i.name.ar); setEn(i === "new" ? "" : i.name.en); setGov(i === "new" ? "" : i.governorateId ?? ""); };

  async function save() {
    const body = { name: { ar, en }, governorateId: gov || null };
    const r = edit === "new" ? await call("POST", `/${route}`, body) : await call("PUT", `/${route}/${(edit as Item).id}`, body);
    if (!r.ok) return setErr(msg(r.data.error));
    setEdit(null); router.refresh();
  }
  async function stop() {
    if (!stopping) return;
    const r = await call("POST", `/${route}/${stopping.id}/stop`, { reason, cascade, from: undefined });
    if (!r.ok) return setErr(msg(r.data.error));
    setStopping(null); router.refresh();
  }
  async function reactivate(i: Item) { const r = await call("POST", `/${route}/${i.id}/reactivate`); if (r.ok) router.refresh(); else alert(msg(r.data.error)); }

  return (
    <div className="grid gap-4">
      {canManage && canCreate && <div><button onClick={() => open("new")} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">+ إضافة {noun}</button></div>}
      <div className="overflow-x-auto rounded-md bg-surface shadow-card">
        <table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-3 text-start">الاسم بالعربية</th><th className="p-3 text-start">الاسم بالإنجليزية</th>{governorates && <th className="p-3 text-start">المدينة</th>}{extraHeader && <th className="p-3 text-start">{extraHeader}</th>}<th className="p-3 text-start">الحالة</th><th className="p-3 text-start">الإجراءات</th></tr></thead>
          <tbody>{items.map((i) => (
            <tr key={i.id} className="border-t border-border">
              <td className="p-3 font-semibold">{i.name.ar}</td><td className="p-3" dir="ltr">{i.name.en}</td>
              {governorates && <td className="p-3">{gname(i.governorateId)}</td>}{extraHeader && <td className="num p-3">{i.extra}</td>}
              <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${i.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{i.active ? "نشط" : "متوقف"}</span></td>
              <td className="flex gap-2 p-3">
                {canManage && route !== "products" && <button onClick={() => open(i)} aria-label="تعديل" className="rounded-sm px-2 py-1 hover:bg-neutral-100">✎</button>}
                {canStop && (i.active ? <button onClick={() => { setStopping(i); setErr(""); setReason(""); }} className="rounded-sm border border-border-strong px-3 py-1 hover:bg-neutral-100">إيقاف</button> : <button onClick={() => reactivate(i)} className="rounded-sm bg-success-tint px-3 py-1 text-success">إعادة تفعيل</button>)}
              </td>
            </tr>))}
            {items.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-muted">لا توجد عناصر</td></tr>}</tbody>
        </table>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? `إضافة ${noun}` : `تعديل ${noun}`}>
        <div className="grid gap-3">
          {governorates && <label className="grid gap-1 text-sm font-semibold">المدينة *<select className={input} value={gov} onChange={(e) => setGov(e.target.value)}><option value="" />{governorates.map((g) => <option key={g.id} value={g.id}>{g.name.ar}</option>)}</select></label>}
          <label className="grid gap-1 text-sm font-semibold">الاسم بالعربية *<input className={input} value={ar} onChange={(e) => setAr(e.target.value)} /></label>
          <label className="grid gap-1 text-sm font-semibold">الاسم بالإنجليزية *<input className={input} dir="ltr" value={en} onChange={(e) => setEn(e.target.value)} /></label>
          {err && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink">حفظ</button><button onClick={() => setEdit(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>
      </Modal>
      <Modal open={!!stopping} onClose={() => setStopping(null)} title={`إيقاف ${stopping?.name.ar ?? ""}`}>
        <p className="mb-3 text-sm">سيختفي من قوائم الإدخال ومن الموقع، ويبقى في السجل والتقارير للأيام التي كان فيها نشطًا. يمكن إعادة تفعيله في أي وقت.</p>
        {stopCascade && <label className="mb-3 flex gap-2 text-sm"><input type="checkbox" checked={cascade} onChange={(e) => setCascade(e.target.checked)} />إيقاف الأسماء التجارية النشطة التابعة له أيضًا</label>}
        <label className="grid gap-1 text-sm font-semibold">السبب (اختياري)<input className={input} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
        {err && <p role="alert" className="mt-2 text-danger">{err}</p>}
        <div className="mt-4 flex gap-3"><button onClick={stop} className="min-h-11 rounded-md bg-danger px-6 font-semibold text-on-dark">إيقاف</button><button onClick={() => setStopping(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
      </Modal>
    </div>
  );
}
