import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = () => process.env.SESSION_SECRET;

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("cineclub-session")?.value;
  const key = secret();
  if (!token || !key || key.length < 32)
    return NextResponse.redirect(new URL("/login", request.url));
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(key));
    if (
      request.nextUrl.pathname.startsWith("/admin") &&
      payload.role !== "admin"
    ) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
    if (
      (request.nextUrl.pathname.startsWith("/buy") ||
        request.nextUrl.pathname.startsWith("/tickets")) &&
      payload.role !== "alumno"
    ) {
      return NextResponse.redirect(new URL("/forbidden", request.url));
    }
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/tickets/:path*", "/admin/:path*", "/buy/:path*"],
};
