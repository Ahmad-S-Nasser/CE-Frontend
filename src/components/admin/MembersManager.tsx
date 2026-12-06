"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, msg } from "./api";
import Modal from "./Modal";

type L = { ar: string; en: string };
export type MemberRow = { id: string; email: string; name: string; phone: string; company: string; notes: string; active: boolean; lastLoginAt: string | null; subscription: { state: string; plan: L | null; start: string | null; end: string | null; daysLeft: number | null } };
type Period = { id: string; plan: L; start: string; end: string; amountPaid: number | null; note: string; activatedBy: string; cancelled: boolean; cancelledReason: string | null };
type Plan = { id: string; name: L; days: number; active: boolean };

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
const STATE: Record<string, [string, string]> = { active: ["نشط", "bg-success-tint text-success"], upcoming: ["قادم", "bg-brand-100 text-brand-700"], expired: ["منتهٍ", "bg-warning-tint text-warning"], cancelled: ["ملغى", "bg-danger-tint text-danger"], none: ["بدون اشتراك", "bg-neutral-100 text-ink-muted"] };
const addDays = (d: string, n: number) => { const x = new Date(`${d}T00:00:00Z`); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

export default function MembersManager({ members, plans, today, canManage, canSubs, canManageSubs }: { members: MemberRow[]; plans: Plan[]; today: string; canManage: boolean; canSubs: boolean; canManageSubs: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState<null | { id?: string; email: string; name: string; phone: string; company: string; notes: string; password: string }>(null);
  const [err, setErr] = useState(""), [secret, setSecret] = useState<null | { who: string; password: string }>(null);
  const [subFor, setSubFor] = useState<MemberRow | null>(null), [periods, setPeriods] = useState<Period[]>([]);
  const [act, setAct] = useState({ planId: "", start: today, end: "", amountPaid: "", note: "" });

  const shown = members.filter((m) => !q || `${m.name} ${m.email} ${m.company} ${m.phone}`.toLowerCase().includes(q.toLowerCase()));

  async function save() {
    if (!edit) return; setErr("");
    const body = { email: edit.email, name: edit.name, phone: edit.phone, company: edit.company, notes: edit.notes, password: edit.password || null };
    const r = edit.id ? await call("PUT", `/members/${edit.id}`, body) : await call<{ password?: string }>("POST", "/members", body);
    if (!r.ok) return setErr(r.data.error === "email_taken" ? "البريد مستخدم لعضو آخر" : r.data.error === "weak_password" ? "كلمة المرور 12 حرفًا على الأقل ولا تكون سهلة التخمين" : msg(r.data.error));
    const pw = (r.data as { password?: string }).password;
    if (pw) setSecret({ who: edit.email, password: pw });
    setEdit(null); router.refresh();
  }
  async function toggle(m: MemberRow) { const r = await call("POST", `/members/${m.id}/${m.active ? "deactivate" : "activate"}`); if (!r.ok) alert(msg(r.data.error)); router.refresh(); }
  async function reset(m: MemberRow) {
    if (!confirm(`إعادة تعيين كلمة مرور ${m.name}؟ ستظهر كلمة المرور الجديدة مرة واحدة.`)) return;
    const r = await call<{ password: string }>("POST", `/members/${m.id}/reset-password`);
    if (r.ok) setSecret({ who: m.email, password: r.data.password }); else alert(msg(r.data.error));
  }
  async function openSubs(m: MemberRow) {
    setSubFor(m); setErr(""); setAct({ planId: plans.find((p) => p.active)?.id ?? "", start: today, end: "", amountPaid: "", note: "" });
    const r = await call<Period[]>("GET", `/members/${m.id}/subscriptions`); setPeriods(r.ok && Array.isArray(r.data) ? (r.data as unknown as Period[]) : []);
  }
  async function activate() {
    if (!subFor) return; setErr("");
    const r = await call("POST", `/members/${subFor.id}/subscriptions`, { planId: act.planId, start: act.start, end: act.end || null, amountPaid: act.amountPaid ? Number(act.amountPaid) : null, note: act.note });
    if (!r.ok) return setErr(r.data.error === "overlap" ? "تتداخل مع فترة اشتراك أخرى لهذا العضو: مدّد الفترة الحالية أو ابدأ بعد انتهائها" : r.data.error === "plan_invalid" ? "اختر خطة" : msg(r.data.error));
    await openSubs(subFor); router.refresh();
  }
  async function extend(p: Period) {
    const end = prompt("تاريخ النهاية الجديد (YYYY-MM-DD)", p.end); if (!end || !subFor) return;
    const r = await call("POST", `/subscriptions/${p.id}/extend`, { end }); if (!r.ok) return alert(r.data.error === "overlap" ? "تتداخل مع فترة أخرى" : msg(r.data.error));
    await openSubs(subFor); router.refresh();
  }
  async function cancel(p: Period) {
    const reason = prompt("سبب الإلغاء (اختياري)"); if (reason === null || !subFor) return;
    const r = await call("POST", `/subscriptions/${p.id}/cancel`, { reason }); if (!r.ok) return alert(msg(r.data.error));
    await openSubs(subFor); router.refresh();
  }

  const plan = plans.find((p) => p.id === act.planId);
  const previewEnd = act.end || (plan ? addDays(act.start, plan.days - 1) : "");
  const f = (k: keyof NonNullable<typeof edit>) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setEdit({ ...edit!, [k]: e.target.value });

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {canManage && <button onClick={() => { setErr(""); setEdit({ email: "", name: "", phone: "", company: "", notes: "", password: "" }); }} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">+ إضافة عضو</button>}
        <input aria-label="بحث" placeholder="ابحث بالاسم أو البريد أو الشركة…" value={q} onChange={(e) => setQ(e.target.value)} className={`${input} max-w-xs`} />
      </div>
      {secret && <div role="status" className="rounded-md border-2 border-warning bg-warning-tint p-4"><p className="font-semibold">كلمة المرور لـ <span dir="ltr">{secret.who}</span> (تظهر مرة واحدة فقط، أرسلها للعضو بشكل آمن):</p><p className="mt-1 text-xl font-bold num select-all">{secret.password}</p><button onClick={() => setSecret(null)} className="mt-2 text-sm underline">تم النسخ</button></div>}
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{["العضو", "الشركة / الهاتف", "الاشتراك", "آخر دخول", "الحالة", ""].map((h, i) => <th key={i} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{shown.map((m) => { const [sl, sc] = STATE[m.subscription.state] ?? STATE.none; return (
          <tr key={m.id} className="border-t border-border">
            <td className="p-3"><b>{m.name}</b><div className="text-ink-muted" dir="ltr">{m.email}</div></td>
            <td className="p-3">{m.company}<div className="num text-ink-muted">{m.phone}</div></td>
            <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${sc}`}>{sl}</span>{m.subscription.end && <div className="mt-1 text-xs text-ink-muted">{m.subscription.plan?.ar} · حتى <span className="num">{m.subscription.end}</span></div>}</td>
            <td className="num p-3">{m.lastLoginAt?.slice(0, 10) ?? "—"}</td>
            <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${m.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{m.active ? "مفعّل" : "موقوف"}</span></td>
            <td className="whitespace-nowrap p-3">
              {canSubs && <button onClick={() => openSubs(m)} className="rounded-sm bg-brand-100 px-3 py-1 hover:bg-brand-300">الاشتراك</button>}
              {canManage && <><button onClick={() => { setErr(""); setEdit({ id: m.id, email: m.email, name: m.name, phone: m.phone, company: m.company, notes: m.notes, password: "" }); }} aria-label="تعديل" className="rounded-sm px-2 py-1 hover:bg-neutral-100">✎</button>
                <button onClick={() => reset(m)} className="rounded-sm px-2 py-1 text-sm hover:bg-neutral-100">كلمة مرور جديدة</button>
                <button onClick={() => toggle(m)} className="rounded-sm border border-border-strong px-3 py-1 hover:bg-neutral-100">{m.active ? "إيقاف" : "تفعيل"}</button></>}
            </td></tr>); })}
          {shown.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-ink-muted">لا يوجد أعضاء</td></tr>}</tbody></table></div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "تعديل عضو" : "إضافة عضو"}>
        {edit && <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">الاسم *<input className={input} value={edit.name} onChange={f("name")} /></label>
          <label className="grid gap-1 text-sm font-semibold">البريد الإلكتروني *<input className={input} dir="ltr" value={edit.email} onChange={f("email")} /></label>
          <label className="grid gap-1 text-sm font-semibold">الهاتف<input className={input} dir="ltr" value={edit.phone} onChange={f("phone")} /></label>
          <label className="grid gap-1 text-sm font-semibold">الشركة<input className={input} value={edit.company} onChange={f("company")} /></label>
          <label className="grid gap-1 text-sm font-semibold">ملاحظات داخلية<textarea rows={3} className={input} value={edit.notes} onChange={f("notes")} /></label>
          {!edit.id && <label className="grid gap-1 text-sm font-semibold">كلمة المرور (اتركها فارغة لتوليد كلمة مرور)<input className={input} dir="ltr" value={edit.password} onChange={f("password")} /></label>}
          {err && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover">حفظ</button><button onClick={() => setEdit(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>}
      </Modal>

      <Modal open={!!subFor} onClose={() => setSubFor(null)} title={`اشتراك ${subFor?.name ?? ""}`} wide>
        {subFor && <div className="grid gap-5">
          <table className="w-full text-sm"><thead><tr className="bg-neutral-100 text-ink-muted">{["الخطة", "من", "إلى", "المبلغ", "فُعّل بواسطة", ""].map((h, i) => <th key={i} className="p-2 text-start">{h}</th>)}</tr></thead>
            <tbody>{periods.map((p) => <tr key={p.id} className={`border-t border-border ${p.cancelled ? "text-ink-muted line-through" : ""}`}><td className="p-2">{p.plan.ar}</td><td className="num p-2">{p.start}</td><td className="num p-2">{p.end}</td><td className="num p-2">{p.amountPaid ?? "—"}</td><td className="p-2">{p.activatedBy}{p.note && <div className="text-xs">{p.note}</div>}</td>
              <td className="whitespace-nowrap p-2">{canManageSubs && !p.cancelled && <><button onClick={() => extend(p)} className="rounded-sm px-2 py-1 hover:bg-neutral-100">تمديد</button><button onClick={() => cancel(p)} className="rounded-sm px-2 py-1 text-danger hover:bg-danger-tint">إلغاء</button></>}</td></tr>)}
              {periods.length === 0 && <tr><td colSpan={6} className="p-4 text-center text-ink-muted">لا توجد فترات اشتراك</td></tr>}</tbody></table>
          {canManageSubs && <div className="grid gap-3 rounded-md bg-brand-50 p-4"><h3 className="font-bold">تفعيل اشتراك جديد (بعد تأكيد استلام الدفع)</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-semibold">الخطة *<select className={input} value={act.planId} onChange={(e) => setAct({ ...act, planId: e.target.value })}><option value="" />{plans.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name.ar} ({p.days} يومًا)</option>)}</select></label>
              <label className="grid gap-1 text-sm font-semibold">المبلغ المستلم<input className={input} dir="ltr" inputMode="decimal" value={act.amountPaid} onChange={(e) => setAct({ ...act, amountPaid: e.target.value })} /></label>
              <label className="grid gap-1 text-sm font-semibold">تاريخ البداية *<input type="date" className={input} value={act.start} onChange={(e) => setAct({ ...act, start: e.target.value })} /></label>
              <label className="grid gap-1 text-sm font-semibold">تاريخ النهاية (يُحسب من الخطة إن تُرك فارغًا)<input type="date" className={input} value={act.end} min={act.start} onChange={(e) => setAct({ ...act, end: e.target.value })} /></label>
            </div>
            {previewEnd && <p className="text-sm">ستكون الفترة: <b className="num">{act.start}</b> → <b className="num">{previewEnd}</b></p>}
            <label className="grid gap-1 text-sm font-semibold">ملاحظة (رقم الإيصال مثلًا)<input className={input} value={act.note} onChange={(e) => setAct({ ...act, note: e.target.value })} /></label>
            {err && <p role="alert" className="text-danger">{err}</p>}
            <div><button onClick={activate} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover">تفعيل الاشتراك</button></div></div>}
        </div>}
      </Modal>
    </div>
  );
}
