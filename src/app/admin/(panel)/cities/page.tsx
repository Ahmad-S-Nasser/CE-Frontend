import type { Metadata } from "next";
import LookupManager from "@/components/admin/LookupManager";
import { adminGet, can, type Lookups, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المدن" };

export default async function CitiesPage() {
  const [me, l] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/lookups")]);
  const items = l.governorates.map((g) => ({ ...g, extra: String(l.areas.filter((a) => a.governorateId === g.id).length) }));
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">المدن</h1>
      <LookupManager route="cities" noun="مدينة" items={items} extraHeader="المناطق الإدارية" canManage={can(me, "cities", "manage")} canStop={can(me, "stopReactivate", "manage")} /></div>
  );
}
