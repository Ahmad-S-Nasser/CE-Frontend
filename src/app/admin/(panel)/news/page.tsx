import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الأخبار" };
type Cat = { id: string; name: { ar: string } };

export default async function NewsAdmin() {
  const [me, items, cats] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/news"), adminGet<Cat[]>("/newsCategories").catch(() => [] as Cat[])]);
  const map = Object.fromEntries(cats.map((c) => [c.id, c.name.ar]));
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">الأخبار</h1>
      <ResourceManager route="news" noun="خبر" items={items} canCreate={can(me, "news", "manage")} canEdit={can(me, "news", "manage")} canDelete={can(me, "news", "delete")}
        columns={[{ label: "الصورة", path: "image", type: "image" }, { label: "العنوان", path: "title.ar", strong: true }, { label: "القسم", path: "categoryId", type: "map", map: map }, { label: "تاريخ النشر", path: "publishedAt", type: "date" }, { label: "منشور", path: "published", type: "bool" }]}
        fields={[
          { name: "title", label: "العنوان", type: "pair", required: true },
          { name: "categoryId", label: "القسم", type: "select", required: true, options: cats.map((c) => ({ value: c.id, label: c.name.ar })) },
          { name: "body", label: "النص", type: "pairRich" },
          { name: "image", label: "الصورة", type: "image" },
          { name: "publishedAt", label: "تاريخ النشر (يمكن جدولته مستقبلًا)", type: "datetime" },
          { name: "published", label: "منشور", type: "bool" },
        ]}
        blank={{ title: { ar: "", en: "" }, body: { ar: "", en: "" }, categoryId: cats[0]?.id ?? "", image: "", published: true, publishedAt: new Date().toISOString() }} /></div>
  );
}
