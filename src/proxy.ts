import { NextResponse, type NextRequest } from "next/server";

// Arabic-first: bare paths go to /ar/... ; /en/... mirrors it.
// The member area needs a session cookie: without one go straight to login (the API still verifies the token and the subscription on every call).
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const m = /^\/(ar|en)\/account(\/|$)/.exec(pathname);
  if (m && !req.cookies.get("ce_member")) {
    req.nextUrl.pathname = `/${m[1]}/login`;
    req.nextUrl.search = "";
    return NextResponse.redirect(req.nextUrl, 307);
  }
  if (/^\/(ar|en)(\/|$)/.test(pathname)) return;
  req.nextUrl.pathname = `/ar${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(req.nextUrl, 308);
}

export const config = { matcher: ["/((?!_next|api|admin|assets|.*\\..*).*)"] };
