import { API } from "@/lib/api";
import { clientIp } from "@/lib/clientIp";

// Same-origin proxy for public forms so the browser never needs the API origin (no CORS) and the API can stay private.
// kind: "quote" or "apply:<jobSlug>"
export async function POST(req: Request, ctx: RouteContext<"/api/forms/[kind]">) {
  const { kind } = await ctx.params;
  const k = decodeURIComponent(kind);
  let path: string;
  if (k === "quote") path = "/api/public/quote";
  else if (k === "subscription") path = "/api/public/subscription-requests";
  else if (k === "newsletter") path = "/api/public/newsletter";
  else if (/^apply:[a-z0-9-]+$/.test(k)) path = `/api/public/jobs/${k.slice(6)}/apply`;
  else return Response.json({ error: "unknown" }, { status: 404 });

  const body = await req.text();
  if (body.length > 20_000) return Response.json({ error: "too large" }, { status: 413 });
  try {
    const r = await fetch(`${API}${path}`, { method: "POST", headers: { "content-type": "application/json", ...clientIp(req.headers) }, body, cache: "no-store" });
    return new Response(await r.text(), { status: r.status, headers: { "content-type": "application/json" } });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
}
