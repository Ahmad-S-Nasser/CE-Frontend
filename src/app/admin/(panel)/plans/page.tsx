import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "خطط الاشتراك" };

export default async function PlansAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/plans")]);
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">خطط الاشتراك</h1><p className="text-sm text-ink-muted">السعر والمدة يُحددان هنا ويظهران في صفحة الاشتراكات. اترك السعر فارغًا ليظهر «يُحدد لاحقًا».</p></div>
      <ResourceManager route="plans" noun="خطة" items={items} canCreate={can(me, "plans", "manage")} canEdit={can(me, "plans", "manage")} canDelete={can(me, "plans", "delete")}
        columns={[{ label: "الاسم", path: "name.ar", strong: true }, { label: "المدة (أيام)", path: "days" }, { label: "السعر", path: "price" }, { label: "ظاهرة", path: "active", type: "bool" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }, { name: "days", label: "المدة بالأيام", type: "number", required: true }, { name: "price", label: "السعر (جنيه، اختياري)", type: "number" }, { name: "active", label: "ظاهرة في الموقع", type: "bool" }]}
        blank={{ name: { ar: "", en: "" }, days: 30, price: null, active: true }} /></div>
  );
}
