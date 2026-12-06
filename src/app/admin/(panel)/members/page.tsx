import type { Metadata } from "next";
import MembersManager, { type MemberRow } from "@/components/admin/MembersManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "عملاء الموقع" };

export default async function MembersPage() {
  const me = await adminGet<Me>("/me");
  const [members, plans] = await Promise.all([adminGet<MemberRow[]>("/members"), can(me, "plans") ? adminGet<{ id: string; name: { ar: string; en: string }; days: number; active: boolean }[]>("/plans") : Promise.resolve([])]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">عملاء الموقع</h1><p className="text-sm text-ink-muted">الحسابات تُنشأ من هنا. الدفع خارج الموقع: بعد تأكيد الاستلام فعّل الاشتراك بتاريخ بداية ونهاية.</p></div>
      <MembersManager members={members} plans={plans} today={today} canManage={can(me, "siteUsers", "manage")} canSubs={can(me, "subscriptions")} canManageSubs={can(me, "subscriptions", "manage")} /></div>
  );
}
