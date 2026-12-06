import { NextResponse, type NextRequest } from "next/server";

// Arabic-first: bare paths go to /ar/... ; /en/... mirrors it.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (/^\/(ar|en)(\/|$)/.test(pathname)) return;
  req.nextUrl.pathname = `/ar${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(req.nextUrl, 308);
}

export const config = { matcher: ["/((?!_next|api|admin|assets|.*\\..*).*)"] };
