/** The address of the visitor as seen by the reverse proxy in front of Next (its last X-Forwarded-For hop). Passed on to the API, which trusts it only when Proxy:Trust is on. */
export function clientIp(h: Headers): Record<string, string> {
  const raw = h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "";
  const ip = raw.split(",").map((x) => x.trim()).filter(Boolean).pop();
  return ip && /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? { "x-forwarded-for": ip } : {};
}
