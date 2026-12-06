import type { Metadata } from "next";
import RolesManager, { type CatItem, type RoleDoc } from "@/components/admin/RolesManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "الأدوار والصلاحيات" };

export default async function RolesPage() {
  const [me, roles, catalogue] = await Promise.all([adminGet<Me>("/me"), adminGet<RoleDoc[]>("/roles"), adminGet<CatItem[]>("/catalogue")]);
  return (
    <div className="grid gap-4"><div><h1 className="text-2xl font-bold">الأدوار والصلاحيات</h1><p className="text-sm text-ink-muted">أنشئ أدوارًا مخصصة وحدد صلاحيات كل قسم. تُطبَّق التغييرات فورًا على المستخدمين.</p></div>
      <RolesManager roles={roles} catalogue={catalogue} canManage={can(me, "roles", "manage")} canDelete={can(me, "roles", "delete")} /></div>
  );
}
