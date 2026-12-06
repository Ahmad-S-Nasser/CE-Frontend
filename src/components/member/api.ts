"use client";
// Browser call to the member API through the same-origin proxy (httpOnly cookie, CSRF header).
export async function mcall<T = unknown>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const r = await fetch(`/api/member${path}`, { method, cache: "no-store", headers: { "x-requested-with": "ce-member", ...(body !== undefined ? { "content-type": "application/json" } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  let data: unknown = {}; try { data = await r.json(); } catch { /* empty */ }
  return { ok: r.ok, status: r.status, data: data as T & { error?: string } };
}
