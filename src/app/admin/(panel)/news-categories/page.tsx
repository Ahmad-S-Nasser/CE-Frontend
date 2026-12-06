import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "أقسام الأخبار" };

export default async function NewsCategoriesAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/newsCategories")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">أقسام الأخبار</h1>
      <ResourceManager route="newsCategories" noun="قسم" items={items} canCreate={can(me, "newsCategories", "manage")} canEdit={can(me, "newsCategories", "manage")} canDelete={can(me, "newsCategories", "delete")}
        columns={[{ label: "الاسم بالعربية", path: "name.ar", strong: true }, { label: "الاسم بالإنجليزية", path: "name.en" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }]} blank={{ name: { ar: "", en: "" } }} /></div>
  );
}
