import { NextRequest, NextResponse } from "next/server";

function clearSessionAndRedirect(req: NextRequest) {
  const response = NextResponse.redirect(new URL("/portal", req.url));
  response.cookies.set("egks_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(req: NextRequest) {
  return clearSessionAndRedirect(req);
}

export async function POST(req: NextRequest) {
  return clearSessionAndRedirect(req);
}