"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { cm } from "@/lib/copyMember";
import type { Lk } from "@/lib/member";
import { mcall } from "./api";

export type AlertRow = { id: string; productId: string | null; governorateId: string | null; kind: string; threshold: number | null; channel: string; active: boolean; lastFiredAt: string | null };
const sel = "min-h-11 rounded-sm border-2 border-border-strong bg-surface px-2 text-sm";

export default function AlertsManager({ lang, lookups, alerts }: { lang: Lang; lookups: Lk; alerts: AlertRow[] }) {
  const x = cm[lang], router = useRouter();
  const [f, setF] = useState({ productId: "", governorateId: "", kind: "below", threshold: "", channel: "app" });
  const [err, setErr] = useState(""), [ok, setOk] = useState(false);
  const kinds: Record<string, string> = { below: x.kindBelow, above: x.kindAbove, rise: x.kindRise, fall: x.kindFall, change: x.kindChange };
  const channels: Record<string, string> = { app: x.chApp, email: x.chEmail, whatsapp: x.chWhatsapp };
  const pn = (id: string | null) => (id ? lookups.products.find((p) => p.id === id)?.name[lang] : x.allProducts);
  const gn = (id: string | null) => (id ? lookups.governorates.find((g) => g.id === id)?.name[lang] : null);

  async function add(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setOk(false);
    const r = await mcall("POST", "/alerts", { productId: f.productId || null, governorateId: f.governorateId || null, kind: f.kind, threshold: f.kind === "change" ? null : Number(f.threshold), channel: f.channel });
    if (!r.ok) return setErr(x.error);
    setOk(true); setF({ ...f, threshold: "" }); router.refresh();
  }
  const toggle = async (a: AlertRow) => { await mcall("PUT", `/alerts/${a.id}/active`, { active: !a.active }); router.refresh(); };
  const del = async (a: AlertRow) => { await mcall("DELETE", `/alerts/${a.id}`); router.refresh(); };

  return (
    <div className="grid gap-6">
      <form onSubmit={add} className="grid gap-3 rounded-md bg-surface p-5 shadow-card">
        <h2 className="text-xl font-bold">{x.newAlert}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-sm font-semibold">{x.product}<select className={sel} value={f.productId} onChange={(e) => setF({ ...f, productId: e.target.value })}><option value="">{x.allProducts}</option>{lookups.products.map((p) => <option key={p.id} value={p.id}>{p.name[lang]}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">{x.city}<select className={sel} value={f.governorateId} onChange={(e) => setF({ ...f, governorateId: e.target.value })}><option value="">{x.allCities}</option>{lookups.governorates.map((g) => <option key={g.id} value={g.id}>{g.name[lang]}</option>)}</select></label>
          <label className="grid gap-1 text-sm font-semibold">{x.alerts}<select className={sel} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{Object.entries(kinds).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          {f.kind !== "change" && <label className="grid gap-1 text-sm font-semibold">{x.threshold}<input required inputMode="decimal" dir="ltr" value={f.threshold} onChange={(e) => setF({ ...f, threshold: e.target.value })} className={`${sel} w-32 num`} /></label>}
          <label className="grid gap-1 text-sm font-semibold">{x.channel}<select className={sel} value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })}>{Object.entries(channels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <button className="min-h-11 rounded-md bg-cta px-5 font-semibold text-ink hover:bg-cta-hover">{x.save}</button>
        </div>
        <p className="text-sm text-ink-muted">{x.chNote}</p>
        {err && <p role="alert" className="text-danger">{err}</p>}{ok && <p role="status" className="text-success">{x.alertSaved}</p>}
      </form>
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{[x.alerts, x.channel, x.lastFired, x.status, ""].map((h, i) => <th key={i} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{alerts.map((a) => (
          <tr key={a.id} className="border-t border-border">
            <td className="p-3">{pn(a.productId)}{gn(a.governorateId) ? ` — ${gn(a.governorateId)}` : ""} <b>{kinds[a.kind]}</b> {a.threshold !== null && <span className="num">{a.threshold.toLocaleString("en-US")}</span>}</td>
            <td className="p-3">{channels[a.channel]}</td><td className="num p-3">{a.lastFiredAt?.slice(0, 10) ?? "—"}</td>
            <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${a.active ? "bg-success-tint text-success" : "bg-neutral-100 text-ink-muted"}`}>{a.active ? x.on : x.off}</span></td>
            <td className="flex gap-2 p-3"><button onClick={() => toggle(a)} className="rounded-sm border border-border-strong px-3 py-1 hover:bg-neutral-100">{a.active ? x.pause : x.resume}</button><button onClick={() => del(a)} className="rounded-sm px-3 py-1 text-danger hover:bg-danger-tint">{x.del}</button></td>
          </tr>))}
          {alerts.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-ink-muted">{x.noAlerts}</td></tr>}</tbody></table></div>
    </div>
  );
}
