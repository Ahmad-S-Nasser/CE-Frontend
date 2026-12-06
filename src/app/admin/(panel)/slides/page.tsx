import type { Metadata } from "next";
import SlideEditor, { type SlideDoc } from "@/components/admin/SlideEditor";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "شرائح الصفحة الرئيسية" };
const IMAGES = [1, 2, 3, 4, 5].map((n) => `/assets/hero/hero-${n}.jpg`);

export default async function SlidesPage() {
  const [me, slides] = await Promise.all([adminGet<Me>("/me"), adminGet<SlideDoc[]>("/slides")]);
  return (
    <div className="grid gap-4">
      <div><h1 className="text-2xl font-bold">شرائح الصفحة الرئيسية</h1><p className="text-sm text-ink-muted">لكل شريحة صورتها وعنوانها ونصها وزرها. الشريحة الأولى تعرض لوحة الأسعار الحية دائمًا، ويمكن تعديل نصها. الصور تُغسل باللون الأزرق الداكن تلقائيًا.</p></div>
      {slides.map((s) => <SlideEditor key={s.id} slide={s} images={IMAGES} canManage={can(me, "slides", "manage")} />)}
    </div>
  );
}
