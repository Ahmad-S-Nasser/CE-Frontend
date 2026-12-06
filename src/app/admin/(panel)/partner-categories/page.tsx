import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "فئات الشركاء" };

export default async function PartnerCategoriesAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/partnerCategories")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">فئات الشركاء</h1>
      <ResourceManager route="partnerCategories" noun="فئة" items={items} canCreate={can(me, "partnerCategories", "manage")} canEdit={can(me, "partnerCategories", "manage")} canDelete={can(me, "partnerCategories", "delete")}
        columns={[{ label: "الاسم بالعربية", path: "name.ar", strong: true }, { label: "الاسم بالإنجليزية", path: "name.en" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }]} blank={{ name: { ar: "", en: "" } }} /></div>
  );
}
