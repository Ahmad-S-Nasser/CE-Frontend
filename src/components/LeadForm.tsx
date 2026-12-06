"use client";
import { useState } from "react";

export type FormField = { name: string; label: string; type?: "text" | "email" | "tel" | "number" | "textarea" | "select"; required?: boolean; options?: { value: string; label: string }[] };

// Used by the quote request and job application forms. Posts to the same-origin proxy.
export default function LeadForm({ kind, fields, submitLabel, okText, failText, requiredText }: {
  kind: string; fields: FormField[]; submitLabel: string; okText: string; failText: string; requiredText: string;
}) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    const errs: Record<string, boolean> = {};
    for (const f of fields) {
      const v = String(fd.get(f.name) ?? "").trim();
      data[f.name] = v;
      if (f.required && !v) errs[f.name] = true;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState("sending");
    try {
      const r = await fetch(`/api/forms/${encodeURIComponent(kind)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      setState(r.ok ? "ok" : "fail");
    } catch { setState("fail"); }
  }

  if (state === "ok") return <p role="status" className="rounded-md bg-success-tint p-4 text-success">{okText}</p>;

  const base = "box-border min-h-11 w-full rounded-sm border-2 bg-surface px-3 text-sm text-ink";
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="mb-1 block text-sm font-semibold">{f.label}{f.required && " *"}</label>
          {f.type === "textarea" ? (
            <textarea id={f.name} name={f.name} rows={4} className={`${base} py-2 ${errors[f.name] ? "border-danger" : "border-border-strong"}`} aria-invalid={!!errors[f.name]} />
          ) : f.type === "select" ? (
            <select id={f.name} name={f.name} className={`${base} ${errors[f.name] ? "border-danger" : "border-border-strong"}`} aria-invalid={!!errors[f.name]}>
              <option value=""></option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : (
            <input id={f.name} name={f.name} type={f.type ?? "text"} className={`${base} ${errors[f.name] ? "border-danger" : "border-border-strong"}`} aria-invalid={!!errors[f.name]} dir={f.type === "email" || f.type === "tel" ? "ltr" : undefined} />
          )}
          {errors[f.name] && <p className="mt-1 text-sm text-danger">{requiredText}</p>}
        </div>
      ))}
      {state === "fail" && <p role="alert" className="text-danger">{failText}</p>}
      <button type="submit" disabled={state === "sending"} className="inline-flex min-h-11 items-center justify-center rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">{submitLabel}</button>
    </form>
  );
}
