import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المنتجون" };

export default async function ProducersAdmin() {
  const [me, items, cats] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/producers"), adminGet<{ id: string; name: { ar: string } }[]>("/producerCategories").catch(() => [])]);
  const catMap = Object.fromEntries(cats.map((c) => [c.id, c.name.ar]));
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">المنتجون</h1>
      <ResourceManager route="producers" noun="منتج" items={items} canCreate={can(me, "producers", "manage")} canEdit={can(me, "producers", "manage")} canDelete={can(me, "producers", "delete")}
        columns={[{ label: "الشعار", path: "logoUrl", type: "image" }, { label: "الاسم", path: "name.ar", strong: true }, { label: "الفئة", path: "categoryId", type: "map", map: catMap }, { label: "English", path: "name.en" }, { label: "نشط", path: "active", type: "bool" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }, { name: "categoryId", label: "الفئة", type: "select", options: cats.map((c) => ({ value: c.id, label: c.name.ar })) }, { name: "logoUrl", label: "الشعار", type: "image" }, { name: "about", label: "نبذة عن الشركة", type: "pairRich" }, { name: "active", label: "نشط", type: "bool" }]}
        blank={{ name: { ar: "", en: "" }, logoUrl: "", about: { ar: "", en: "" }, active: true }} /></div>
  );
}
