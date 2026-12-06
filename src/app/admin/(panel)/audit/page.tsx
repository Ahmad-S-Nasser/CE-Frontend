import type { Metadata } from "next";
import { adminGet } from "@/lib/admin";

export const metadata: Metadata = { title: "سجل النشاط" };
type Entry = { id: string; at: string; userName: string; action: string; entity: string; entityId?: string; details?: string };

export default async function AuditPage() {
  const rows = await adminGet<Entry[]>("/audit?take=200");
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">سجل النشاط</h1><p className="text-sm text-ink-muted">كل إجراء إداري يُسجَّل هنا باسم المستخدم.</p></div>
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{["الوقت", "المستخدم", "الإجراء", "الكيان", "التفاصيل"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="num whitespace-nowrap p-3">{r.at.replace("T", " ").slice(0, 19)}</td><td className="p-3">{r.userName}</td><td className="p-3 font-mono text-xs" dir="ltr">{r.action}</td><td className="p-3 text-xs" dir="ltr">{r.entity}{r.entityId ? ` · ${r.entityId.slice(0, 8)}` : ""}</td><td className="p-3 text-xs">{r.details}</td></tr>)}</tbody></table></div></div>
  );
}
