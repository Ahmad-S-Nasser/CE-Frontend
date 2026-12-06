import type { Metadata } from "next";
import UsersManager, { type UserDoc } from "@/components/admin/UsersManager";
import { adminGet, can, type Me } from "@/lib/admin";

export const metadata: Metadata = { title: "مستخدمو لوحة التحكم" };

export default async function UsersPage() {
  const [me, users, roles] = await Promise.all([adminGet<Me>("/me"), adminGet<UserDoc[]>("/users"), adminGet<{ id: string; name: string }[]>("/roles")]);
  return (
    <div className="grid gap-4"><h1 className="text-2xl font-bold">مستخدمو لوحة التحكم</h1>
      <UsersManager users={users} roles={roles} canManage={can(me, "dashUsers", "manage")} /></div>
  );
}
