import type { Metadata } from "next";
import Link from "next/link";
import RequestStatus from "@/components/admin/RequestStatus";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "طلبات الاشتراك" };
type Req = { id: string; memberId: string | null; name: string; email: string; phone: string; company: string; planId: string; message: string; createdAt: string; status: string };

export default async function RequestsPage() {
  const me = await adminGet<Me>("/me");
  const [rows, plans] = await Promise.all([adminGet<Req[]>("/subscription-requests"), can(me, "plans") ? adminGet<{ id: string; name: { ar: string } }[]>("/plans") : Promise.resolve([])]);
  const pn = Object.fromEntries(plans.map((p) => [p.id, p.name.ar]));
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">طلبات الاشتراك</h1><p className="text-sm text-ink-muted">طلبات من صفحة الاشتراكات أو من حساب عضو. أنشئ العضو وفعّل اشتراكه من «عملاء الموقع» بعد الدفع.</p></div>
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{["التاريخ", "الاسم", "الشركة", "الهاتف", "البريد", "الخطة", "ملاحظة", "نوع الطلب", "الحالة"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="num whitespace-nowrap p-3">{r.createdAt.slice(0, 10)}</td><td className="p-3">{r.name}</td><td className="p-3">{r.company}</td><td className="num p-3">{r.phone}</td><td className="p-3" dir="ltr">{r.email}</td><td className="p-3">{pn[r.planId] ?? "—"}</td><td className="p-3">{r.message}</td>
          <td className="p-3">{r.memberId ? "تجديد من عضو" : <Link href="/admin/members" className="text-brand-700 underline">زائر جديد</Link>}</td><td className="p-3"><RequestStatus id={r.id} status={r.status} canEdit={can(me, "subscriptionRequests", "manage")} /></td></tr>)}
          {rows.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-ink-muted">لا توجد طلبات</td></tr>}</tbody></table></div></div>
  );
}
