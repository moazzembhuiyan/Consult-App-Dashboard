import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdminToken } from "@/utils/token";

const AUTH_ROUTES = [
  "/login",
  "/forgot-password",
  "/otp-verification",
  "/set-new-password",
];

export function middleware(request: NextRequest) {
  const { nextUrl } = request;
  const token = request.cookies.get("consultz_token")?.value;

  // Must be a well-formed token that belongs to an admin. Expiry is handled by
  // the API + refresh-token flow, so an expired access token can still refresh.
  const isLoggedIn = isAdminToken(token);
  const isAuthRoute = AUTH_ROUTES.includes(nextUrl.pathname);

  if (isLoggedIn && isAuthRoute) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  if (!isLoggedIn && !isAuthRoute) {
    const res = NextResponse.redirect(new URL("/login", request.url));
    if (token) res.cookies.delete("consultz_token"); // drop invalid cookie
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|favicon-16x16.png|favicon-32x32.png|apple-touch-icon.png|site.webmanifest|firebase-messaging-sw.js|nouser.png|.*\.(?:png|jpg|jpeg|svg|webp|ico|woff2?)$).*)",
  ],
};
