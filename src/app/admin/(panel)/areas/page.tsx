import type { Metadata } from "next";
import LookupManager from "@/components/admin/LookupManager";
import { adminGet, can, type Lookups, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المناطق الإدارية" };

export default async function AreasPage() {
  const [me, l] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/lookups")]);
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">المناطق الإدارية</h1><p className="text-sm text-ink-muted">اختيارية: السعر بدون منطقة يعني سعر المدينة كلها، ويمكن أن يتعايش مع أسعار المناطق.</p></div>
      <LookupManager route="areas" noun="منطقة" items={l.areas} governorates={l.governorates} canManage={can(me, "areas", "manage")} canStop={can(me, "stopReactivate", "manage")} /></div>
  );
}
