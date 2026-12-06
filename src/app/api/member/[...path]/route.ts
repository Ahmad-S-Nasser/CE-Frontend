import { cookies } from "next/headers";
import { API } from "@/lib/api";
import { clientIp } from "@/lib/clientIp";
import { MEMBER_COOKIE } from "@/lib/member";

// Browser -> Next -> API. The member token lives in an httpOnly cookie; the API enforces login + subscription on every call.
async function forward(req: Request, ctx: RouteContext<"/api/member/[...path]">) {
  const { path } = await ctx.params;
  const jar = await cookies();
  const joined = path.join("/");
  if (req.method !== "GET" && req.headers.get("x-requested-with") !== "ce-member") return Response.json({ error: "csrf" }, { status: 403 });

  if (joined === "logout" && req.method === "POST") {
    const t = jar.get(MEMBER_COOKIE)?.value; // sign out on the server too: the token stops working on every device
    if (t) await fetch(`${API}/api/member/logout`, { method: "POST", cache: "no-store", headers: { ...clientIp(req.headers), authorization: `Bearer ${t}` } }).catch(() => null);
    jar.delete({ name: MEMBER_COOKIE, path: "/" }); return Response.json({ ok: true });
  }

  const token = jar.get(MEMBER_COOKIE)?.value;
  const entry = joined === "login" || joined === "register";
  if (!entry && !token) return Response.json({ error: "unauthorized" }, { status: 401 });
  const body = req.method === "GET" || req.method === "DELETE" ? undefined : await req.text();
  if (body && body.length > 20_000) return Response.json({ error: "too large" }, { status: 413 });
  const url = new URL(req.url);
  let r: Response;
  try {
    r = await fetch(`${API}/api/member/${path.map(encodeURIComponent).join("/")}${url.search}`, {
      method: req.method, body, cache: "no-store",
      headers: { ...clientIp(req.headers), ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { "content-type": "application/json" } : {}) },
    });
  } catch { return Response.json({ error: "unavailable" }, { status: 502 }); }

  if (entry) {
    const j = (await r.json().catch(() => ({}))) as { token?: string; error?: string };
    if (!r.ok || !j.token) return Response.json({ error: j.error ?? "invalid_credentials" }, { status: r.status === 429 ? 429 : r.status === 400 ? 400 : 401 });
    jar.set(MEMBER_COOKIE, j.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 24 * 3600 });
    return Response.json({ ok: true });
  }
  if (joined === "password" && req.method === "POST" && r.ok) { // other devices were signed out; keep this one with the fresh token
    const j = (await r.json().catch(() => ({}))) as { token?: string };
    if (j.token) jar.set(MEMBER_COOKIE, j.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 7 * 24 * 3600 });
    return Response.json({ ok: true });
  }
  const ct = r.headers.get("content-type") ?? "application/json";
  const headers: Record<string, string> = { "content-type": ct };
  const cd = r.headers.get("content-disposition"); if (cd) headers["content-disposition"] = cd;
  return new Response(ct.startsWith("application/json") || ct.startsWith("text/csv") ? await r.text() : await r.arrayBuffer(), { status: r.status, headers });
}
export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
