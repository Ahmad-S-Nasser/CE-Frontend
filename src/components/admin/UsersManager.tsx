"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, msg } from "./api";
import Modal from "./Modal";

export type UserDoc = { id: string; email: string; name: string; roleId: string; active: boolean };
const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

export default function UsersManager({ users, roles, canManage }: { users: UserDoc[]; roles: { id: string; name: string }[]; canManage: boolean }) {
  const router = useRouter();
  const [edit, setEdit] = useState<null | UserDoc | "new">(null);
  const [f, setF] = useState({ email: "", name: "", roleId: "", password: "", active: true }), [err, setErr] = useState("");
  const open = (u: UserDoc | "new") => { setEdit(u); setErr(""); setF(u === "new" ? { email: "", name: "", roleId: "", password: "", active: true } : { email: u.email, name: u.name, roleId: u.roleId, password: "", active: u.active }); };
  async function save() {
    const r = edit === "new" ? await call("POST", "/users", f) : await call("PUT", `/users/${(edit as UserDoc).id}`, f);
    if (!r.ok) return setErr(msg(r.data.error)); setEdit(null); router.refresh();
  }
  return (
    <div className="grid gap-4">
      {canManage && <div><button onClick={() => open("new")} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink">+ إضافة مستخدم</button></div>}
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{["الاسم", "البريد الإلكتروني", "الدور", "الحالة", ""].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{users.map((u) => <tr key={u.id} className="border-t border-border"><td className="p-3 font-semibold">{u.name}</td><td className="p-3" dir="ltr">{u.email}</td><td className="p-3">{roles.find((r) => r.id === u.roleId)?.name}</td><td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${u.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{u.active ? "نشط" : "موقوف"}</span></td><td className="p-3">{canManage && <button onClick={() => open(u)} aria-label="تعديل">✎</button>}</td></tr>)}</tbody></table></div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "إضافة مستخدم" : "تعديل مستخدم"}>
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">الاسم *<input className={input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-semibold">البريد الإلكتروني *<input className={input} dir="ltr" disabled={edit !== "new"} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label className="grid gap-1 text-sm font-semibold">الدور *<select className={input} value={f.roleId} onChange={(e) => setF({ ...f, roleId: e.target.value })}><option value="" />{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">{edit === "new" ? "كلمة المرور *" : "كلمة مرور جديدة (اتركها فارغة للإبقاء)"}<input className={input} dir="ltr" type="password" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
          <label className="flex gap-2 text-sm"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} />نشط</label>
          {err && <p role="alert" className="text-danger">{err}</p>}
          <div className="flex gap-3"><button onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink">حفظ</button><button onClick={() => setEdit(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
        </div>
      </Modal>
    </div>
  );
}
