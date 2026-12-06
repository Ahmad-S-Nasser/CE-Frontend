import type { Metadata } from "next";
import LookupManager from "@/components/admin/LookupManager";
import { adminGet, can, type Lookups, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المنتجات" };

export default async function ProductsPage() {
  const [me, l] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/lookups")]);
  const items = l.products.map((p) => ({ ...p, extra: String(l.tradeNames.filter((t) => t.productId === p.id && t.active).length) }));
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">المنتجات</h1><p className="text-sm text-ink-muted">إيقاف منتج يخفيه من الإدخال ومن الموقع ويبقي تاريخه في السجل والتقارير.</p></div>
      <LookupManager route="products" noun="منتج" items={items} extraHeader="أسماء تجارية نشطة" canManage={can(me, "products", "manage")} canStop={can(me, "stopReactivate", "manage")} stopCascade /></div>
  );
}
