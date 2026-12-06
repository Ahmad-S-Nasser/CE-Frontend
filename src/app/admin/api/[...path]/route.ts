import { cookies } from "next/headers";
import { API } from "@/lib/api";
import { COOKIE } from "@/lib/admin";
import { clientIp } from "@/lib/clientIp";

// Browser -> Next -> API. The token stays in an httpOnly cookie; the API still enforces every permission.
async function forward(req: Request, ctx: RouteContext<"/admin/api/[...path]">) {
  const { path } = await ctx.params;
  if (req.method !== "GET" && req.headers.get("x-requested-with") !== "ce-admin") return Response.json({ error: "csrf" }, { status: 403 });
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return Response.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(req.url);
  const type = req.headers.get("content-type") ?? "";
  const multipart = type.startsWith("multipart/form-data");
  // uploads are binary: forward bytes untouched with the original boundary; everything else is JSON text
  const body = req.method === "GET" || req.method === "DELETE" ? undefined : multipart ? await req.arrayBuffer() : await req.text();
  if (multipart && (body as ArrayBuffer).byteLength > 6 * 1024 * 1024) return Response.json({ error: "file_size" }, { status: 413 });
  const r = await fetch(`${API}/api/admin/${path.map(encodeURIComponent).join("/")}${url.search}`, {
    method: req.method, body, cache: "no-store",
    headers: { ...clientIp(req.headers), authorization: `Bearer ${token}`, ...(body !== undefined ? { "content-type": multipart ? type : "application/json" } : {}) },
  });
  const ct = r.headers.get("content-type") ?? "application/json";
  const headers: Record<string, string> = { "content-type": ct };
  const cd = r.headers.get("content-disposition"); if (cd) headers["content-disposition"] = cd;
  // report downloads are binary (xlsx/pdf): pass the bytes through untouched
  return new Response(ct.startsWith("application/json") || ct.startsWith("text/") ? await r.text() : await r.arrayBuffer(), { status: r.status, headers });
}
export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
