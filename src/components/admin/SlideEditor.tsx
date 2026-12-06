"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { L } from "@/lib/admin";
import { call, msg } from "./api";

export type SlideDoc = { id: string; order: number; active: boolean; kind: string; image: string; href: string; eyebrow: L; title: L; text: L; cta: L; facts: { value: L; label: L }[] };
const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

function Pair({ label, v, on, area = false }: { label: string; v: L; on: (v: L) => void; area?: boolean }) {
  const C = area ? "textarea" : "input";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-semibold">{label} (عربي)<C className={input} value={v.ar} onChange={(e) => on({ ...v, ar: e.target.value })} /></label>
      <label className="grid gap-1 text-sm font-semibold">{label} (English)<C dir="ltr" className={input} value={v.en} onChange={(e) => on({ ...v, en: e.target.value })} /></label>
    </div>
  );
}

// One editable slide: image, eyebrow, headline, text, button and (slides 2-5) fact cards. Slide 1 stays the live price board.
export default function SlideEditor({ slide, images, canManage }: { slide: SlideDoc; images: string[]; canManage: boolean }) {
  const router = useRouter();
  const [s, setS] = useState(slide);
  const [state, setState] = useState<"idle" | "saving" | "ok">("idle"), [err, setErr] = useState("");
  const board = s.kind === "board";
  async function save() {
    setState("saving"); setErr("");
    const r = await call("PUT", `/slides/${s.id}`, s);
    if (!r.ok) { setState("idle"); return setErr(msg(r.data.error)); }
    setState("ok"); router.refresh();
  }
  return (
    <details className="rounded-md bg-surface shadow-card" open={board}>
      <summary className="flex cursor-pointer flex-wrap items-center gap-3 p-4"><span className="num rounded-pill bg-brand-100 px-3 py-0.5 text-sm">{s.order + 1}</span><b>{s.title.ar}</b>{board && <span className="rounded-pill bg-accent-tint px-2 text-xs">لوحة الأسعار الحية دائمًا</span>}{!s.active && <span className="rounded-pill bg-neutral-100 px-2 text-xs">مخفية</span>}</summary>
      <fieldset disabled={!canManage} className="grid gap-4 border-t border-border p-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <label className="grid gap-1 text-sm font-semibold">الصورة<select className={input} value={s.image} onChange={(e) => setS({ ...s, image: e.target.value })}>{[...new Set([s.image, ...images])].map((i) => <option key={i} value={i}>{i}</option>)}</select></label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.image} alt="" className="h-20 w-full rounded-sm object-cover grayscale" />
        </div>
        <Pair label="التسمية العلوية" v={s.eyebrow} on={(eyebrow) => setS({ ...s, eyebrow })} />
        <Pair label="العنوان" v={s.title} on={(title) => setS({ ...s, title })} />
        <Pair label="النص" v={s.text} on={(text) => setS({ ...s, text })} area />
        <Pair label="نص الزر" v={s.cta} on={(cta) => setS({ ...s, cta })} />
        <label className="grid max-w-sm gap-1 text-sm font-semibold">رابط الزر (داخلي)<input dir="ltr" className={input} value={s.href} onChange={(e) => setS({ ...s, href: e.target.value })} /></label>
        {!board && (
          <div className="grid gap-3"><div className="text-sm font-semibold">بطاقات الحقائق</div>
            {s.facts.map((f, i) => <div key={i} className="grid gap-2 rounded-sm border border-border p-3"><Pair label="القيمة" v={f.value} on={(value) => setS({ ...s, facts: s.facts.map((x, j) => (j === i ? { ...x, value } : x)) })} /><Pair label="الوصف" v={f.label} on={(label) => setS({ ...s, facts: s.facts.map((x, j) => (j === i ? { ...x, label } : x)) })} /></div>)}
          </div>)}
        {!board && <label className="flex gap-2 text-sm"><input type="checkbox" checked={s.active} onChange={(e) => setS({ ...s, active: e.target.checked })} />ظاهرة في الموقع</label>}
        {err && <p role="alert" className="text-danger">{err}</p>}
        {state === "ok" && <p role="status" className="text-success">تم الحفظ وسُجّل في سجل النشاط.</p>}
        {canManage && <div><button type="button" onClick={save} disabled={state === "saving"} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">حفظ الشريحة</button></div>}
      </fieldset>
    </details>
  );
}
