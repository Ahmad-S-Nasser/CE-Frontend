"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { call, msg } from "./api";
import Modal from "./Modal";
import RichEditor from "./RichEditor";

export type FieldType = "number" | "text" | "textarea" | "pair" | "pairArea" | "pairRich" | "select" | "bool" | "image" | "datetime" | "url";
export type Field = { name: string; label: string; type: FieldType; required?: boolean; options?: { value: string; label: string }[]; help?: string; ltr?: boolean };
export type Column = { label: string; path: string; type?: "text" | "bool" | "date" | "image" | "map"; map?: Record<string, string>; strong?: boolean };
type Doc = Record<string, unknown>;

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
const get = (o: Doc, path: string): unknown => path.split(".").reduce<unknown>((a, k) => (a && typeof a === "object" ? (a as Doc)[k] : undefined), o);
const setIn = (o: Doc, path: string, v: unknown): Doc => {
  const [h, ...rest] = path.split(".");
  return { ...o, [h]: rest.length ? setIn(((o[h] as Doc) ?? {}), rest.join("."), v) : v };
};

function ImageField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function pick(file: File | undefined) {
    if (!file) return;
    setBusy(true); setErr("");
    const fd = new FormData(); fd.append("file", file);
    const r = await fetch("/admin/api/upload", { method: "POST", headers: { "x-requested-with": "ce-admin" }, body: fd });
    setBusy(false);
    const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!r.ok || !j.url) return setErr(j.error === "file_type" ? "صيغة غير مدعومة (JPG أو PNG أو WebP)" : j.error === "file_size" ? "الحجم الأقصى 5 ميجابايت" : msg(j.error));
    onChange(j.url);
  }
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {value ? <img src={value} alt="" className="h-16 w-28 rounded-sm border border-border object-cover" /> : <span className="grid h-16 w-28 place-items-center rounded-sm bg-neutral-100 text-xs text-ink-muted">بدون صورة</span>}
        <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-brand-100 px-4 text-sm font-semibold hover:bg-brand-300">{busy ? "جارٍ الرفع…" : `رفع ${label}`}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} /></label>
        {value && <button type="button" onClick={() => onChange("")} className="text-sm text-danger">إزالة</button>}
      </div>
      {err && <p role="alert" className="text-sm text-danger">{err}</p>}
    </div>
  );
}

function Input({ f, doc, set }: { f: Field; doc: Doc; set: (path: string, v: unknown) => void }) {
  const v = get(doc, f.name);
  const s = (x: unknown) => (typeof x === "string" ? x : "");
  const req = f.required ? " *" : "";
  if (f.type === "bool") return <label className="flex gap-2 text-sm"><input type="checkbox" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} />{f.label}</label>;
  if (f.type === "image") return <div className="grid gap-1"><div className="text-sm font-semibold">{f.label}{req}</div><ImageField value={s(v)} onChange={(u) => set(f.name, u)} label={f.label} /></div>;
  if (f.type === "pairRich") return (
    <div className="grid gap-4">
      <div className="grid gap-1"><div className="text-sm font-semibold">{f.label} (عربي){req}</div><RichEditor dir="rtl" label={`${f.label} (عربي)`} value={s(get(doc, `${f.name}.ar`))} onChange={(h) => set(`${f.name}.ar`, h)} /></div>
      <div className="grid gap-1"><div className="text-sm font-semibold">{f.label} (English){req}</div><RichEditor dir="ltr" label={`${f.label} (English)`} value={s(get(doc, `${f.name}.en`))} onChange={(h) => set(`${f.name}.en`, h)} /></div>
    </div>
  );
  if (f.type === "pair" || f.type === "pairArea") {
    const C = f.type === "pairArea" ? "textarea" : "input";
    const rows = f.type === "pairArea" ? 8 : undefined;
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold">{f.label} (عربي){req}<C rows={rows} className={input} value={s(get(doc, `${f.name}.ar`))} onChange={(e) => set(`${f.name}.ar`, e.target.value)} /></label>
        <label className="grid gap-1 text-sm font-semibold">{f.label} (English){req}<C rows={rows} dir="ltr" className={input} value={s(get(doc, `${f.name}.en`))} onChange={(e) => set(`${f.name}.en`, e.target.value)} /></label>
      </div>
    );
  }
  if (f.type === "select") return <label className="grid gap-1 text-sm font-semibold">{f.label}{req}<select className={input} value={s(v)} onChange={(e) => set(f.name, e.target.value)}><option value="" />{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>;
  if (f.type === "datetime") return <label className="grid gap-1 text-sm font-semibold">{f.label}{req}<input type="datetime-local" className={input} value={s(v).slice(0, 16)} onChange={(e) => set(f.name, e.target.value ? new Date(e.target.value).toISOString() : "")} /></label>;
  if (f.type === "number") return <label className="grid gap-1 text-sm font-semibold">{f.label}{req}<input inputMode="decimal" dir="ltr" className={input} value={v === null || v === undefined ? "" : String(v)} onChange={(e) => set(f.name, e.target.value.trim() === "" ? null : Number.isNaN(Number(e.target.value)) ? v : Number(e.target.value))} /></label>;
  if (f.type === "textarea") return <label className="grid gap-1 text-sm font-semibold">{f.label}{req}<textarea rows={4} className={input} value={s(v)} onChange={(e) => set(f.name, e.target.value)} /></label>;
  return <label className="grid gap-1 text-sm font-semibold">{f.label}{req}<input className={input} dir={f.type === "url" || f.ltr ? "ltr" : undefined} value={s(v)} onChange={(e) => set(f.name, e.target.value)} />{f.help && <span className="text-xs font-normal text-ink-muted">{f.help}</span>}</label>;
}

function Cell({ c, d }: { c: Column; d: Doc }) {
  const v = get(d, c.path);
  if (c.type === "bool") return <span className={`rounded-pill px-2 py-0.5 text-xs ${v ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{v ? "نعم" : "لا"}</span>;
  if (c.type === "image") return v ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={String(v)} alt="" className="h-10 w-16 rounded-sm border border-border object-cover" /> : <span className="text-ink-muted">—</span>;
  if (c.type === "date") return <span className="num">{String(v ?? "").slice(0, 10)}</span>;
  if (c.type === "map") return <>{c.map?.[String(v)] ?? String(v ?? "")}</>;
  return <span className={c.strong ? "font-semibold" : ""}>{String(v ?? "")}</span>;
}

/** Config-driven list + create/edit/delete for the content screens. Permission flags come from the server page. */
export default function ResourceManager({ route, noun, items, columns, fields, blank, canCreate, canEdit, canDelete, empty = "لا توجد عناصر" }: {
  route: string; noun: string; items: Doc[]; columns: Column[]; fields: Field[]; blank: Doc; canCreate: boolean; canEdit: boolean; canDelete: boolean; empty?: string;
}) {
  const router = useRouter();
  const [edit, setEdit] = useState<null | { doc: Doc; isNew: boolean }>(null);
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const set = (path: string, v: unknown) => setEdit((e) => (e ? { ...e, doc: setIn(e.doc, path, v) } : e));

  async function save() {
    if (!edit) return;
    setBusy(true); setErr("");
    const r = edit.isNew ? await call("POST", `/${route}`, edit.doc) : await call("PUT", `/${route}/${edit.doc.id}`, edit.doc);
    setBusy(false);
    if (!r.ok) return setErr(msg(r.data.error));
    setEdit(null); router.refresh();
  }
  async function del(d: Doc) {
    if (!confirm(`حذف هذا ${noun} نهائيًا؟`)) return;
    const r = await call("DELETE", `/${route}/${d.id}`);
    if (!r.ok) return alert(msg(r.data.error));
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {canCreate && <div><button onClick={() => { setErr(""); setEdit({ doc: structuredClone(blank), isNew: true }); }} className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">+ إضافة {noun}</button></div>}
      <div className="overflow-x-auto rounded-md bg-surface shadow-card">
        <table className="w-full text-sm">
          <thead><tr className="bg-neutral-100 text-ink-muted">{columns.map((c) => <th key={c.label} scope="col" className="p-3 text-start font-semibold">{c.label}</th>)}<th className="p-3" /></tr></thead>
          <tbody>
            {items.map((d) => (
              <tr key={String(d.id)} className="border-t border-border">
                {columns.map((c) => <td key={c.label} className="p-3"><Cell c={c} d={d} /></td>)}
                <td className="whitespace-nowrap p-3">
                  {canEdit && <button onClick={() => { setErr(""); setEdit({ doc: structuredClone(d), isNew: false }); }} aria-label="تعديل" className="rounded-sm px-2 py-1 hover:bg-neutral-100">✎</button>}
                  {canDelete && <button onClick={() => del(d)} aria-label="حذف" className="rounded-sm px-2 py-1 text-danger hover:bg-danger-tint">🗑</button>}
                </td>
              </tr>))}
            {items.length === 0 && <tr><td colSpan={columns.length + 1} className="p-6 text-center text-ink-muted">{empty}</td></tr>}
          </tbody>
        </table>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.isNew ? `إضافة ${noun}` : `تعديل ${noun}`} wide>
        {edit && (
          <div className="grid gap-4">
            {fields.map((f) => <Input key={f.name} f={f} doc={edit.doc} set={set} />)}
            {err && <p role="alert" className="text-danger">{err}</p>}
            <div className="flex gap-3"><button disabled={busy} onClick={save} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">حفظ</button><button onClick={() => setEdit(null)} className="min-h-11 rounded-md bg-neutral-100 px-6">إلغاء</button></div>
          </div>)}
      </Modal>
    </div>
  );
}
