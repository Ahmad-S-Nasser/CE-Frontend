import type { Metadata } from "next";
import ResourceManager from "@/components/admin/ResourceManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الإعلانات" };
const PLACE = { home: "الرئيسية", news: "الأخبار", partners: "الشركاء", producers: "المنتجون" };

export default async function AdsAdmin() {
  const [me, items] = await Promise.all([adminGet<Me>("/me"), adminGet<Record<string, unknown>[]>("/ads")]);
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">الإعلانات</h1><p className="text-sm text-ink-muted">تظهر دائمًا بعلامة «إعلان» ولا تظهر داخل جداول الأسعار.</p></div>
      <ResourceManager route="ads" noun="إعلان" items={items} canCreate={can(me, "ads", "manage")} canEdit={can(me, "ads", "manage")} canDelete={can(me, "ads", "delete")}
        columns={[{ label: "الصورة", path: "image", type: "image" }, { label: "الموضع", path: "placement", type: "map", map: PLACE }, { label: "الوصف", path: "alt" }, { label: "الرابط", path: "url" }, { label: "نشط", path: "active", type: "bool" }]}
        fields={[
          { name: "placement", label: "الموضع", type: "select", required: true, options: Object.entries(PLACE).map(([value, label]) => ({ value, label })) },
          { name: "image", label: "الصورة", type: "image", required: true },
          { name: "alt", label: "وصف الصورة (لقارئ الشاشة)", type: "text" },
          { name: "url", label: "الرابط", type: "url", help: "يبدأ بـ https:// أو /" },
          { name: "active", label: "نشط", type: "bool" },
        ]}
        blank={{ placement: "home", image: "", alt: "", url: "", active: true }} /></div>
  );
}
