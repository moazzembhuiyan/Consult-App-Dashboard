import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

const b64 = (o: object) =>
  Buffer.from(JSON.stringify(o)).toString("base64url");
const jwt = (payload: object) => `${b64({ alg: "HS256" })}.${b64(payload)}.sig`;

const req = (path: string, token?: string) =>
  new NextRequest(`http://localhost:3008${path}`, {
    headers: token ? { cookie: `consultz_token=${token}` } : {},
  });

const location = (res: Response) => res.headers.get("location") || "";

describe("route protection middleware", () => {
  it("redirects anonymous users from /admin to /login", () => {
    const res = middleware(req("/admin/dashboard"));
    expect(location(res)).toContain("/login");
  });

  it("redirects a non-admin token to /login", () => {
    const res = middleware(req("/admin/dashboard", jwt({ role: "consult" })));
    expect(location(res)).toContain("/login");
  });

  it("redirects a forged non-JWT cookie to /login", () => {
    const res = middleware(req("/admin/dashboard", "1"));
    expect(location(res)).toContain("/login");
  });

  it("lets an admin through to /admin", () => {
    const res = middleware(req("/admin/dashboard", jwt({ role: "admin" })));
    expect(location(res)).toBe("");
  });

  it("sends a logged-in admin away from /login", () => {
    const res = middleware(req("/login", jwt({ role: "admin" })));
    expect(location(res)).toContain("/admin/dashboard");
  });

  it("lets anonymous users open /login and /forgot-password", () => {
    expect(location(middleware(req("/login")))).toBe("");
    expect(location(middleware(req("/forgot-password")))).toBe("");
  });
});
