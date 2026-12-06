import type { Metadata } from "next";
import DealStatus from "@/components/admin/DealStatus";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الصفقات" };
type Deal = { id: string; name: string; company: string; phone: string; email: string; product: string; governorate: string; quantity: string; notes: string; createdAt: string; status: string };

export default async function DealsPage() {
  const [rows, me] = await Promise.all([adminGet<Deal[]>("/deals"), adminGet<Me>("/me")]);
  const canEdit = can(me, "deals", "manage");
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">الصفقات</h1><p className="text-sm text-ink-muted">طلبات عرض السعر القادمة من الموقع.</p></div>
      <div className="overflow-x-auto rounded-md bg-surface shadow-card"><table className="w-full text-sm">
        <thead><tr className="bg-neutral-100 text-ink-muted">{["التاريخ", "الاسم", "الشركة", "الهاتف", "المنتج", "المدينة", "الكمية", "ملاحظات", "الحالة"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-border"><td className="num whitespace-nowrap p-3">{r.createdAt.slice(0, 10)}</td><td className="p-3">{r.name}</td><td className="p-3">{r.company}</td><td className="num p-3">{r.phone}</td><td className="p-3">{r.product}</td><td className="p-3">{r.governorate}</td><td className="p-3">{r.quantity}</td><td className="p-3">{r.notes}</td><td className="p-3"><DealStatus id={r.id} status={r.status} canEdit={canEdit} /></td></tr>)}
          {rows.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-ink-muted">لا توجد طلبات</td></tr>}</tbody></table></div></div>
  );
}
