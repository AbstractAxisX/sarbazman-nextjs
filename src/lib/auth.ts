import crypto from "crypto";
import { cookies } from "next/headers";

const SECRET = process.env.AUTH_SECRET || "sarbazman-fullstack-secret-key-2026-change-in-prod";
const USER_COOKIE = "sarbazman_user_session";
const ADMIN_COOKIE = "sarbazman_admin_session";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(`${password}:${SECRET}`).digest("hex");
}

function signPayload(payload: string): string {
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return payload;
}

export function setUserSessionCookie(userId: string) {
  const cookieStore = cookies();
  cookieStore.set(USER_COOKIE, signPayload(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearUserSessionCookie() {
  const cookieStore = cookies();
  cookieStore.delete(USER_COOKIE);
}

export function getSessionUserId(): string {
  const cookieStore = cookies();
  const token = cookieStore.get(USER_COOKIE)?.value;
  const verified = verifyToken(token);
  return verified || "usr_default_1";
}

export function setAdminSessionCookie(username: string) {
  const cookieStore = cookies();
  cookieStore.set(ADMIN_COOKIE, signPayload(`admin:${username}`), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminSessionCookie() {
  const cookieStore = cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

export function isAdminAuthenticated(): boolean {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  const verified = verifyToken(token);
  return Boolean(verified && verified.startsWith("admin:"));
}
