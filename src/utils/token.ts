import { jwtDecode } from "jwt-decode";

export type TokenInfo = { role?: string; exp?: number };

// Decode (NOT verify) a JWT. Verification is the API's job; this is only used
// for routing decisions (is it a well-formed admin token?).
export function decodeToken(token?: string | null): TokenInfo | null {
  if (!token || typeof token !== "string") return null;
  try {
    return jwtDecode<TokenInfo>(token);
  } catch {
    return null;
  }
}

export function isAdminToken(token?: string | null): boolean {
  return decodeToken(token)?.role === "admin";
}

// Days until the cookie should expire (access-token lifetime, else 7 days)
export function cookieLifetimeDays(token?: string | null): number {
  const exp = decodeToken(token)?.exp;
  if (!exp) return 7;
  const days = (exp * 1000 - Date.now()) / 86_400_000;
  // keep the cookie at least a day: the API refresh flow renews the token
  return Math.max(days, 1);
}
