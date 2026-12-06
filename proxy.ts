import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/auth";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (
    pathname.startsWith("/portal/student") ||
    pathname.startsWith("/portal/teacher") ||
    pathname.startsWith("/portal/admin")
  ) {
    const token = req.cookies.get("egks_session")?.value;
    const session = token ? await verifySession(token) : null;

    if (!session) {
      const roleParam = pathname.split("/")[2] || "student";
      const loginUrl = new URL(`/portal?role=${roleParam}`, req.url);
      return NextResponse.redirect(loginUrl);
    }

    const expectedRole = pathname.split("/")[2]?.toUpperCase();
    if (expectedRole && session.role !== expectedRole) {
      const correctPath = `/portal/${session.role.toLowerCase()}`;
      return NextResponse.redirect(new URL(correctPath, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/portal/student/:path*", "/portal/teacher/:path*", "/portal/admin/:path*"],
};