"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";
import { c } from "@/lib/copy";

export default function LoginForm({ lang }: { lang: Lang }) {
  const x = cm[lang], base = c[lang], router = useRouter();
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const fd = new FormData(e.currentTarget);
    try {
      const r = await fetch("/api/member/login", { method: "POST", headers: { "content-type": "application/json", "x-requested-with": "ce-member" }, body: JSON.stringify({ email: fd.get("email"), password: fd.get("password") }) });
      if (r.ok) { router.push(`/${lang}/account`); router.refresh(); return; }
      setErr(r.status === 429 ? x.tooMany : r.status === 401 ? x.invalid : x.unavailable);
    } catch { setErr(x.unavailable); }
    setBusy(false);
  }
  const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4">
      <label className="grid gap-1 text-sm font-semibold">{base.email}<input name="email" type="email" required autoComplete="username" dir="ltr" className={input} /></label>
      <label className="grid gap-1 text-sm font-semibold">{base.password}<input name="password" type="password" required autoComplete="current-password" dir="ltr" className={input} /></label>
      {err && <p role="alert" className="rounded-sm bg-danger-tint p-2 text-sm text-danger">{err}</p>}
      <button disabled={busy} className="min-h-11 rounded-md bg-cta font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">{base.signIn}</button>
      <p className="text-sm text-ink-muted">{x.forgotText}</p>
    </form>
  );
}
