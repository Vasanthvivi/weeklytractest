import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = ["/team", "/log", "/dashboard"];
const authRoutes = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const userId = request.cookies.get("user_id")?.value;
  const { pathname } = request.nextUrl;

  // Root → redirect based on auth state
  if (pathname === "/") {
    return NextResponse.redirect(
      new URL(userId ? "/dashboard" : "/login", request.url)
    );
  }

  // Unauthenticated user tries to access protected page → send to login
  // Use exact match OR startsWith(r + "/") to avoid "/log" matching "/login"
  if (protectedRoutes.some((r) => pathname === r || pathname.startsWith(r + "/")) && !userId) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Authenticated user tries to access login/register → send to dashboard
  if (authRoutes.some((r) => pathname === r || pathname.startsWith(r + "/")) && userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Only intercept the specific routes we care about.
  // Avoid broad matchers — they catch _next/data RSC requests and cause redirect loops.
  matcher: [
    "/",
    "/login",
    "/register",
    "/team/:path*",
    "/log/:path*",
    "/dashboard/:path*",
  ],
};

