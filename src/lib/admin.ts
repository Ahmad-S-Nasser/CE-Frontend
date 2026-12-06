import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API } from "./api";

export const COOKIE = "ce_admin";

export type Me = { id: string; name: string; email: string; role: string; permissions: Record<string, { view: boolean; manage: boolean; delete: boolean }> };

/** Server-side call to the admin API with the session token. 401 sends the user to the login page. */
export async function adminGet<T>(path: string): Promise<T> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) redirect("/admin/login");
  const r = await fetch(`${API}/api/admin${path}`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (r.status === 401) redirect("/admin/login");
  if (r.status === 403) throw new Error("forbidden");
  if (!r.ok) throw new Error(`admin api ${r.status}`);
  return (await r.json()) as T;
}

export const can = (me: Me, resource: string, level: "view" | "manage" | "delete" = "view") => {
  const p = me.permissions[resource];
  return !!p && (level === "view" ? p.view || p.manage || p.delete : p[level]);
};

export type L = { ar: string; en: string };
export type Lookups = {
  products: { id: string; name: L; active: boolean }[];
  producers: { id: string; name: L; active: boolean }[];
  governorates: { id: string; name: L; active: boolean }[];
  areas: { id: string; governorateId: string; name: L; active: boolean }[];
  sources: { id: string; name: L; active: boolean }[];
  tradeNames: { id: string; productId: string; producerId: string; name: L; active: boolean }[];
};
