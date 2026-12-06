"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";
import type { MemberMe } from "@/lib/member";
import { mcall } from "./api";

const input = "box-border min-h-11 w-full rounded-sm border-2 border-border-strong bg-surface px-3 text-sm";

export default function AccountPanel({ lang, me, plans }: { lang: Lang; me: MemberMe; plans: { id: string; name: string }[] }) {
  const x = cm[lang], router = useRouter();
  const [p, setP] = useState({ name: me.name, phone: me.phone, company: me.company }), [pMsg, setPMsg] = useState("");
  const [pw, setPw] = useState({ current: "", next: "" }), [pwMsg, setPwMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [plan, setPlan] = useState(""), [rMsg, setRMsg] = useState("");

  async function saveProfile(e: React.FormEvent) { e.preventDefault(); const r = await mcall("PUT", "/me", p); setPMsg(r.ok ? x.saved : x.error); if (r.ok) router.refresh(); }
  async function savePw(e: React.FormEvent) {
    e.preventDefault(); const r = await mcall("POST", "/password", { current: pw.current, new: pw.next });
    setPwMsg(r.ok ? { ok: true, t: x.saved } : { ok: false, t: r.data.error === "wrong_password" ? x.wrongPw : r.data.error === "weak_password" ? x.weakPw : x.error });
    if (r.ok) setPw({ current: "", next: "" });
  }
  async function renew() { const r = await mcall<{ duplicate?: boolean }>("POST", "/renewal", { planId: plan }); setRMsg(!r.ok ? x.error : r.data.duplicate ? x.renewDup : x.renewSent); }
  async function logout() { await mcall("POST", "/logout"); router.push(`/${lang}/login`); router.refresh(); }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form onSubmit={saveProfile} className="grid content-start gap-3 rounded-md bg-surface p-5 shadow-card">
        <h2 className="text-xl font-bold">{x.account}</h2>
        <label className="grid gap-1 text-sm font-semibold">{x.email}<input value={me.email} readOnly dir="ltr" className={`${input} bg-neutral-100`} /></label>
        <label className="grid gap-1 text-sm font-semibold">{x.name}<input required value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className={input} /></label>
        <label className="grid gap-1 text-sm font-semibold">{x.phone}<input value={p.phone} dir="ltr" onChange={(e) => setP({ ...p, phone: e.target.value })} className={input} /></label>
        <label className="grid gap-1 text-sm font-semibold">{x.company}<input value={p.company} onChange={(e) => setP({ ...p, company: e.target.value })} className={input} /></label>
        <div className="flex items-center gap-3"><button className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover">{x.saveBtn}</button>{pMsg && <span role="status" className="text-sm">{pMsg}</span>}</div>
      </form>
      <div className="grid content-start gap-6">
        <form onSubmit={savePw} className="grid gap-3 rounded-md bg-surface p-5 shadow-card">
          <h2 className="text-xl font-bold">{x.password}</h2>
          <label className="grid gap-1 text-sm font-semibold">{x.curPw}<input type="password" required autoComplete="current-password" dir="ltr" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className={input} /></label>
          <label className="grid gap-1 text-sm font-semibold">{x.newPw}<input type="password" required minLength={10} autoComplete="new-password" dir="ltr" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className={input} /></label>
          <div className="flex items-center gap-3"><button className="min-h-11 rounded-md bg-brand-700 px-6 font-semibold text-on-dark">{x.saveBtn}</button>{pwMsg && <span role={pwMsg.ok ? "status" : "alert"} className={`text-sm ${pwMsg.ok ? "text-success" : "text-danger"}`}>{pwMsg.t}</span>}</div>
        </form>
        <section className="grid gap-3 rounded-md bg-brand-50 p-5">
          <h2 className="text-xl font-bold">{x.renew}</h2><p className="text-sm">{x.payNote}</p>
          <label className="grid gap-1 text-sm font-semibold">{x.plan}<select value={plan} onChange={(e) => setPlan(e.target.value)} className={input}><option value="">{x.anyPlan}</option>{plans.map((q) => <option key={q.id} value={q.id}>{q.name}</option>)}</select></label>
          <div className="flex items-center gap-3"><button type="button" onClick={renew} className="min-h-11 rounded-md bg-cta px-6 font-semibold text-ink hover:bg-cta-hover">{x.renew}</button>{rMsg && <span role="status" className="text-sm">{rMsg}</span>}</div>
        </section>
        <button type="button" onClick={logout} className="min-h-11 justify-self-start rounded-md border-2 border-border-strong px-6 font-semibold hover:bg-neutral-100">{x.logout}</button>
      </div>
    </div>
  );
}
