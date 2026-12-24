import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/session";
import { isStaff } from "@/lib/permissions";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const session = await verifySession(token);

  const isAuthPage =
    pathname === "/portal/login" ||
    pathname === "/portal/register" ||
    pathname === "/portal/forgot" ||
    pathname === "/portal/reset";
  const isAdminArea = pathname.startsWith("/admin");
  const isPortalArea = pathname.startsWith("/portal") && !isAuthPage;

  // Already signed in? Skip the login/register screens.
  if (isAuthPage) {
    if (session) {
      const target = isStaff(session.role) ? "/admin" : "/portal";
      return NextResponse.redirect(new URL(target, req.url));
    }
    return NextResponse.next();
  }

  if (isAdminArea || isPortalArea) {
    if (!session) {
      const url = new URL("/portal/login", req.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
    if (isAdminArea && !isStaff(session.role)) {
      return NextResponse.redirect(new URL("/portal", req.url));
    }
    if (isPortalArea && isStaff(session.role)) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/:path*", "/admin/:path*"],
};
