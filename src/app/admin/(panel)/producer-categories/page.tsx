import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "فئات المنتجين" };

export default async function ProducerCategoriesAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/producerCategories")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">فئات المنتجين</h1>
      <ResourceManager route="producerCategories" noun="فئة" items={items} canCreate={can(me, "producerCategories", "manage")} canEdit={can(me, "producerCategories", "manage")} canDelete={can(me, "producerCategories", "delete")}
        columns={[{ label: "الاسم بالعربية", path: "name.ar", strong: true }, { label: "الاسم بالإنجليزية", path: "name.en" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }]} blank={{ name: { ar: "", en: "" } }} /></div>
  );
}
