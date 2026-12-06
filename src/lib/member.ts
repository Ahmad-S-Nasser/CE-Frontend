import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { API } from "./api";

export const MEMBER_COOKIE = "ce_member";

export type Sub = { state: "active" | "upcoming" | "expired" | "cancelled" | "none"; plan: { ar: string; en: string } | null; start: string | null; end: string | null; daysLeft: number | null };
export type MemberMe = { id: string; name: string; email: string; phone: string; company: string; subscription: Sub };
export type Lk = { products: { id: string; name: { ar: string; en: string } }[]; governorates: { id: string; name: { ar: string; en: string } }[] };

/** Server-side call to the member API with the session cookie. 401 -> login. 403 subscription_required is returned, not thrown, so pages can show the upgrade panel. */
export async function memberGet<T>(lang: string, path: string): Promise<{ status: number; data: T | null }> {
  const token = (await cookies()).get(MEMBER_COOKIE)?.value;
  if (!token) redirect(`/${lang}/login`);
  const r = await fetch(`${API}/api/member${path}`, { headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  if (r.status === 401) redirect(`/${lang}/login`);
  if (r.status === 403) return { status: 403, data: null };
  if (!r.ok) throw new Error(`member api ${r.status}`);
  return { status: r.status, data: (await r.json()) as T };
}
