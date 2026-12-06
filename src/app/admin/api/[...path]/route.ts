import { cookies } from "next/headers";
import { API } from "@/lib/api";
import { COOKIE } from "@/lib/admin";

// Browser -> Next -> API. The token stays in an httpOnly cookie; the API still enforces every permission.
async function forward(req: Request, ctx: RouteContext<"/admin/api/[...path]">) {
  const { path } = await ctx.params;
  if (req.method !== "GET" && req.headers.get("x-requested-with") !== "ce-admin") return Response.json({ error: "csrf" }, { status: 403 });
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return Response.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const body = req.method === "GET" || req.method === "DELETE" ? undefined : await req.text();
  const r = await fetch(`${API}/api/admin/${path.map(encodeURIComponent).join("/")}${url.search}`, {
    method: req.method, body, cache: "no-store",
    headers: { authorization: `Bearer ${token}`, ...(body ? { "content-type": "application/json" } : {}) },
  });
  return new Response(await r.text(), { status: r.status, headers: { "content-type": r.headers.get("content-type") ?? "application/json" } });
}
export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
