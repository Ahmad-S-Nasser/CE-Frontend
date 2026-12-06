import type { Metadata } from "next";
import LookupManager from "@/components/admin/LookupManager";
import { adminGet, can, type Lookups, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "المصادر" };

export default async function SourcesPage() {
  const [me, l] = await Promise.all([adminGet<Me>("/me"), adminGet<Lookups>("/lookups")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">المصادر</h1>
      <LookupManager route="sources" noun="مصدر" items={l.sources} canManage={can(me, "sources", "manage")} canStop={can(me, "stopReactivate", "manage")} /></div>
  );
}
