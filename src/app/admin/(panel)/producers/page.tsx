import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المنتجون" };

export default async function ProducersAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/producers")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">المنتجون</h1>
      <ResourceManager route="producers" noun="منتج" items={items} canCreate={can(me, "producers", "manage")} canEdit={can(me, "producers", "manage")} canDelete={can(me, "producers", "delete")}
        columns={[{ label: "الشعار", path: "logoUrl", type: "image" }, { label: "الاسم", path: "name.ar", strong: true }, { label: "English", path: "name.en" }, { label: "نشط", path: "active", type: "bool" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }, { name: "logoUrl", label: "الشعار", type: "image" }, { name: "active", label: "نشط", type: "bool" }]}
        blank={{ name: { ar: "", en: "" }, logoUrl: "", active: true }} /></div>
  );
}
