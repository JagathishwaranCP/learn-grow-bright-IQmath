import { and, eq, gt } from "drizzle-orm";
import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server";

import { isAdminRole, type AdminSessionUser } from "@/lib/admin-types";
import { getDb } from "@/server/db";
import { randomToken, sha256Hex } from "@/server/crypto";
import { requestIp, requestIsHttps, requestUserAgent } from "@/server/env";
import { adminSessions, adminUsers } from "@/server/schema";

const COOKIE_NAME = "iqmath_admin_session";
const SESSION_HOURS = 8;

function cookieOptions(): {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
} {
  return {
    httpOnly: true,
    secure: requestIsHttps(),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  };
}

function nowIso() {
  return new Date().toISOString();
}

function expiresIso() {
  return new Date(Date.now() + SESSION_HOURS * 60 * 60 * 1000).toISOString();
}

export async function createAdminSession(adminUserId: string) {
  const db = await getDb();
  const token = randomToken();
  const createdAt = nowIso();
  await db.insert(adminSessions).values({
    id: crypto.randomUUID(),
    adminUserId,
    tokenHash: await sha256Hex(token),
    expiresAt: expiresIso(),
    createdAt,
    ip: requestIp(),
    userAgent: requestUserAgent(),
  });
  setCookie(COOKIE_NAME, token, cookieOptions());
}

export async function clearAdminSession() {
  const token = getCookie(COOKIE_NAME);
  if (token) {
    const db = await getDb();
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, await sha256Hex(token)));
  }
  deleteCookie(COOKIE_NAME, cookieOptions());
}

export async function readAdminSession(): Promise<AdminSessionUser | null> {
  const token = getCookie(COOKIE_NAME);
  if (!token) return null;
  const db = await getDb();
  const tokenHash = await sha256Hex(token);
  const rows = await db
    .select({
      sessionId: adminSessions.id,
      expiresAt: adminSessions.expiresAt,
      id: adminUsers.id,
      email: adminUsers.email,
      name: adminUsers.name,
      role: adminUsers.role,
      status: adminUsers.status,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
    .where(and(eq(adminSessions.tokenHash, tokenHash), gt(adminSessions.expiresAt, nowIso())))
    .limit(1);
  const row = rows[0];
  if (!row || row.status !== "active" || !isAdminRole(row.role)) {
    if (row) await db.delete(adminSessions).where(eq(adminSessions.id, row.sessionId));
    deleteCookie(COOKIE_NAME, cookieOptions());
    return null;
  }
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function requireAdminSession(roles?: AdminSessionUser["role"][]) {
  const session = await readAdminSession();
  if (!session) {
    throw new Error("Admin authentication required.");
  }
  if (roles && !roles.includes(session.role)) {
    throw new Error("You do not have permission for this admin action.");
  }
  return session;
}
