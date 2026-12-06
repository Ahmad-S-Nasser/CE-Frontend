"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { c } from "@/lib/copy";
import { cm } from "@/lib/copyMember";

export default function RegisterForm({ lang }: { lang: Lang }) {
  const x = cm[lang], b = c[lang], router = useRouter();
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) { setBusy(false); return; } // honeypot: real users never fill this hidden field
    try {
      const r = await fetch("/api/member/register", { method: "POST", headers: { "content-type": "application/json", "x-requested-with": "ce-member" }, body: JSON.stringify({ name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"), company: fd.get("company"), password: fd.get("password") }) });
      if (r.ok) { router.push(`/${lang}/account/subscription`); router.refresh(); return; }
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      setErr(r.status === 429 ? x.regTooMany : j.error === "email_taken" ? x.emailTaken : j.error === "weak_password" ? x.weakPw : x.error);
    } catch { setErr(x.unavailable); }
    setBusy(false);
  }
  const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4">
      <label className="grid gap-1 text-sm font-semibold">{b.name} *<input name="name" required maxLength={120} autoComplete="name" className={input} /></label>
      <label className="grid gap-1 text-sm font-semibold">{b.email} *<input name="email" type="email" required autoComplete="email" dir="ltr" className={input} /></label>
      <label className="grid gap-1 text-sm font-semibold">{b.phone}<input name="phone" type="tel" maxLength={30} autoComplete="tel" dir="ltr" className={input} /></label>
      <label className="grid gap-1 text-sm font-semibold">{b.company}<input name="company" maxLength={160} autoComplete="organization" className={input} /></label>
      <label className="grid gap-1 text-sm font-semibold">{x.pwHint} *<input name="password" type="password" required minLength={10} autoComplete="new-password" dir="ltr" className={input} /></label>
      <div aria-hidden className="absolute -start-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {err && <p role="alert" className="rounded-sm bg-danger-tint p-2 text-sm text-danger">{err}</p>}
      <button disabled={busy} className="min-h-11 rounded-md bg-cta font-semibold text-ink hover:bg-cta-hover disabled:opacity-60">{x.createAccount}</button>
      <p className="text-sm text-ink-muted">{x.regNote}</p>
      <Link href={`/${lang}/login`} className="text-sm text-brand-700 underline">{x.haveAccount}</Link>
    </form>
  );
}
