import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الصفحات الثابتة" };

export default async function PagesAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/pages")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">الصفحات الثابتة</h1>
      <ResourceManager route="pages" noun="صفحة" items={items} canCreate={false} canEdit={can(me, "pages", "manage")} canDelete={false}
        columns={[{ label: "العنوان", path: "title.ar", strong: true }, { label: "الرابط", path: "slug" }, { label: "منشورة", path: "published", type: "bool" }]}
        fields={[{ name: "title", label: "العنوان", type: "pair", required: true }, { name: "body", label: "المحتوى", type: "pairArea" }, { name: "published", label: "منشورة", type: "bool" }]}
        blank={{}} /></div>
  );
}
