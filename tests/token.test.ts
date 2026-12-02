import { describe, expect, it } from "vitest";
import { cookieLifetimeDays, decodeToken, isAdminToken } from "@/utils/token";

const b64 = (o: object) =>
  Buffer.from(JSON.stringify(o)).toString("base64url");
const makeJwt = (payload: object) =>
  `${b64({ alg: "HS256", typ: "JWT" })}.${b64(payload)}.sig`;

describe("token utils", () => {
  it("rejects missing or malformed tokens", () => {
    expect(decodeToken(undefined)).toBeNull();
    expect(decodeToken("garbage")).toBeNull();
    expect(isAdminToken("not.a.jwt")).toBe(false);
    expect(isAdminToken("")).toBe(false);
  });

  it("accepts only admin role", () => {
    expect(isAdminToken(makeJwt({ role: "admin" }))).toBe(true);
    expect(isAdminToken(makeJwt({ role: "expert" }))).toBe(false);
    expect(isAdminToken(makeJwt({}))).toBe(false);
  });

  it("cookie lifetime is at least 1 day, 7 days without exp", () => {
    expect(cookieLifetimeDays(makeJwt({ role: "admin" }))).toBe(7);
    const soon = Math.floor(Date.now() / 1000) + 60;
    expect(cookieLifetimeDays(makeJwt({ exp: soon }))).toBe(1);
    const week = Math.floor(Date.now() / 1000) + 10 * 86400;
    expect(cookieLifetimeDays(makeJwt({ exp: week }))).toBeGreaterThan(9);
  });
});
