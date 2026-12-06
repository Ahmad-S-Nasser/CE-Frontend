"use client";
import { useState } from "react";

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

export default function NewsletterForm({ topics, labels }: {
  topics: string[][]; labels: { name: string; email: string; subscribe: string; ok: string; fail: string; required: string };
}) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const [missing, setMissing] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    if (!email.includes("@")) return setMissing(true);
    setMissing(false); setState("sending");
    try {
      const r = await fetch("/api/forms/newsletter", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: String(fd.get("name") ?? ""), email, topics: fd.getAll("topics").map(String) }),
      });
      setState(r.ok ? "ok" : "fail");
    } catch { setState("fail"); }
  }
  if (state === "ok") return <p role="status" className="rounded-md bg-success-tint p-4 text-success">{labels.ok}</p>;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-3.5">
      <div><label htmlFor="nl-name" className="mb-1 block text-sm font-semibold">{labels.name}</label><input id="nl-name" name="name" className={input} autoComplete="name" /></div>
      <div><label htmlFor="nl-email" className="mb-1 block text-sm font-semibold">{labels.email} *</label>
        <input id="nl-email" name="email" type="email" dir="ltr" autoComplete="email" aria-invalid={missing} className={`${input} ${missing ? "border-danger" : ""}`} />
        {missing && <p className="mt-1 text-sm text-danger">{labels.required}</p>}</div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
        {topics.map(([v, l], k) => <label key={v} className="flex items-center gap-2"><input type="checkbox" name="topics" value={v} defaultChecked={k === 0} />{l}</label>)}
      </div>
      {state === "fail" && <p role="alert" className="text-danger">{labels.fail}</p>}
      <div><button type="submit" disabled={state === "sending"} className="inline-flex h-11 items-center rounded-(--radius-btn) border border-brand-700 px-5 text-sm font-semibold text-brand-700 hover:bg-brand-50 disabled:opacity-60">{labels.subscribe}</button></div>
    </form>
  );
}
