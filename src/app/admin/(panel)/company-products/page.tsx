import type { Metadata } from "next";
import Link from "next/link";
import CompanyProducts, { type Lookups } from "@/components/admin/CompanyProducts";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "منتجات الشركات" };

export default async function CompanyProductsAdmin() {
  const [me, lookups] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/availability/lookups")]);
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-bold">منتجات الشركات</h1>
        <p className="text-sm text-ink-muted">محتوى خريطة المصنعين: منتجات كل شركة وأماكن بيع كل منتج، واحدًا واحدًا.
          {can(me, "producers") && <> بيانات الشركة وشعارها من <Link className="font-semibold text-brand-700 underline" href="/admin/producers">المنتجون</Link>.</>}
        </p>
      </div>
      <CompanyProducts lookups={lookups} rights={{ add: can(me, "products", "manage"), remove: can(me, "products", "delete"), places: can(me, "availability", "manage"), stop: can(me, "stopReactivate", "manage"), areas: can(me, "areas", "manage") }} />
    </div>
  );
}
