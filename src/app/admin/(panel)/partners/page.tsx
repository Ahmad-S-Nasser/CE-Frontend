import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "شركاء الصناعة" };

export default async function PartnersAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/partners")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">شركاء الصناعة</h1>
      <ResourceManager route="partners" noun="شريك" items={items} canCreate={can(me, "partners", "manage")} canEdit={can(me, "partners", "manage")} canDelete={can(me, "partners", "delete")}
        columns={[{ label: "الشعار", path: "logo", type: "image" }, { label: "الاسم", path: "name.ar", strong: true }, { label: "الرابط", path: "url" }, { label: "ظاهر", path: "visible", type: "bool" }]}
        fields={[{ name: "name", label: "الاسم", type: "pair", required: true }, { name: "logo", label: "الشعار", type: "image" }, { name: "url", label: "رابط الموقع", type: "url" }, { name: "visible", label: "ظاهر في الموقع", type: "bool" }]}
        blank={{ name: { ar: "", en: "" }, logo: "", url: "", category: "partners", visible: true }} /></div>
  );
}
