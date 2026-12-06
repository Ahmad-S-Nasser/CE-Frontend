"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, msg } from "./api";
import Modal from "./Modal";

type Perm = { view: boolean; manage: boolean; delete: boolean };
export type RoleDoc = { id: string; name: string; system: boolean; permissions: Record<string, Perm>; permissionCount: number; users: number };
export type CatItem = { key: string; group: string; label: string; viewOnly: boolean };
const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

// Per-person custom roles with the permission tree (view / manage / delete per resource). Manage and delete imply view.
export default function RolesManager({ roles, catalogue, canManage, canDelete }: { roles: RoleDoc[]; catalogue: CatItem[]; canManage: boolean; canDelete: boolean }) {
  const router = useRouter();
  const [edit, setEdit] = useState<null | RoleDoc | "new">(null);
  const [name, setName] = useState(""), [perms, setPerms] = useState<Record<string, Perm>>({}), [err, setErr] = useState("");
  const groups = [...new Set(catalogue.map((c) => c.group))];
  const open = (r: RoleDoc | "new") => { setEdit(r); setErr(""); setName(r === "new" ? "" : r.name); setPerms(r === "new" ? {} : structuredClone(r.permissions)); };
  const toggle = (k: string, f: keyof Perm) => {
    const cur = perms[k] ?? { view: false, manage: false, delete: false }; const on = !cur[f];
    const next = { ...cur, [f]: on };
    if (f !== "view" && on) next.view = true; if (f === "view" && !on) { next.manage = false; next.delete = false; }
    setPerms({ ...perms, [k]: next });
  };
  async function save() {
    const r = edit === "new" ? await call("POST", "/roles", { name, permissions: perms }) : await call("PUT", `/roles/${(edit as RoleDoc).id}`, { name, permissions: perms });
    if (!r.ok) return setErr(msg(r.data.error)); setEdit(null); router.refresh();
  }
  async function del(r: RoleDoc) { if (!confirm(`حذف الدور «${r.name}»؟`)) return; const x = await call("DELETE", `/roles/${r.id}`); if (!x.ok) return alert(msg(x.data.error)); router.refresh(); }
  const ro = edit !== "new" && !!edit && edit.system;

  return (
    <div className="grid gap-4">
      {canManage && <div><button onClick={() => open("new")} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink">+ إضافة دور</button></div>}
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted"><th className="p-3 text-start">الدور</th><th className="p-3 text-start">عدد الصلاحيات</th><th className="p-3 text-start">المستخدمون</th><th className="p-3 text-start">الإجراءات</th></tr></thead>
        <tbody>{roles.map((r) => (
          <tr key={r.id} className="border-t border-border"><td className="p-3 font-semibold">{r.name}{r.system && <span className="ms-2 rounded-pill bg-neutral-100 px-2 text-xs">نظام</span>}</td><td className="num p-3">{r.system ? "كل الصلاحيات" : r.permissionCount}</td><td className="num p-3">{r.users}</td>
            <td className="p-3"><button onClick={() => open(r)} aria-label="عرض / تعديل" className="px-2">{r.system || !canManage ? "👁" : "✎"}</button>{!r.system && canDelete && <button onClick={() => del(r)} aria-label="حذف" className="px-2 text-danger">🗑</button>}</td></tr>))}</tbody></table></div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === "new" ? "إضافة دور" : `الدور: ${name}`} wide>
        <fieldset disabled={ro || !canManage} className="grid gap-4">
          <label className="grid gap-1 text-sm font-semibold">اسم الدور<input className={input} value={name} onChange={(e) => setName(e.target.value)} /></label>
          {groups.map((g) => (
            <section key={g}><h3 className="mb-1 font-semibold text-brand-700">{g}</h3>
              <ul className="divide-y divide-border rounded-sm border border-border">{catalogue.filter((c) => c.group === g).map((c) => { const p = perms[c.key] ?? { view: false, manage: false, delete: false }; return (
                <li key={c.key} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"><span>{c.label}</span>
                  <span className="flex gap-4"><label className="flex gap-1"><input type="checkbox" checked={ro ? true : p.view} onChange={() => toggle(c.key, "view")} />عرض</label>{!c.viewOnly && <><label className="flex gap-1"><input type="checkbox" checked={ro ? true : p.manage} onChange={() => toggle(c.key, "manage")} />إدارة</label><label className="flex gap-1"><input type="checkbox" checked={ro ? true : p.delete} onChange={() => toggle(c.key, "delete")} />حذف</label></>}</span></li>); })}</ul></section>))}
        </fieldset>
        {err && <p role="alert" className="mt-3 text-danger">{err}</p>}
        <div className="mt-4 flex gap-3">{!ro && canManage && <button onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink">حفظ التغييرات</button>}<button onClick={() => setEdit(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إغلاق</button></div>
      </Modal>
    </div>
  );
}
