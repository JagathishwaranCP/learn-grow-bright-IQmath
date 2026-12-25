import { and, desc, eq, gte, sql } from "drizzle-orm";

import {
  isAdminRole,
  isAdminStatus,
  type AdminRole,
  type AdminSessionUser,
  type AdminStaffRecord,
} from "@/lib/admin-types";
import { writeAdminActivity } from "@/server/admin-activity";
import { clearAdminSession, createAdminSession, requireAdminSession } from "@/server/admin-session";
import {
  dummyPasswordHashPromise,
  dummyPasswordSalt,
  hashPassword,
  randomSalt,
  randomToken,
  sha256Hex,
  verifyPassword,
} from "@/server/crypto";
import { getDb } from "@/server/db";
import { getAdminSecret, isLocalDev, requestIp } from "@/server/env";
import { adminLoginAttempts, adminPasswordResets, adminUsers } from "@/server/schema";

const LOCK_WINDOW_MS = 15 * 60 * 1000;
const LOCK_LIMIT = 5;
const RESET_MINUTES = 30;
const GENERIC_LOGIN_ERROR = "Invalid email or password.";
const GENERIC_RESET_MESSAGE = "If that admin email exists, a reset link was created.";

function nowIso() {
  return new Date().toISOString();
}

function windowStartIso() {
  return new Date(Date.now() - LOCK_WINDOW_MS).toISOString();
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function recordAttempt(email: string, ip: string, succeeded: boolean) {
  const db = await getDb();
  await db.insert(adminLoginAttempts).values({
    id: crypto.randomUUID(),
    email,
    ip,
    succeeded: succeeded ? 1 : 0,
    createdAt: nowIso(),
  });
}

async function isLocked(email: string, ip: string) {
  const db = await getDb();
  const since = windowStartIso();
  const emailFails = await db
    .select({ count: sql<number>`count(*)` })
    .from(adminLoginAttempts)
    .where(
      and(eq(adminLoginAttempts.email, email), eq(adminLoginAttempts.succeeded, 0), gte(adminLoginAttempts.createdAt, since)),
    );
  const ipFails = await db
    .select({ count: sql<number>`count(*)` })
    .from(adminLoginAttempts)
    .where(and(eq(adminLoginAttempts.ip, ip), eq(adminLoginAttempts.succeeded, 0), gte(adminLoginAttempts.createdAt, since)));
  const emailCount = emailFails[0]?.count ?? 0;
  const ipCount = ipFails[0]?.count ?? 0;
  return emailCount >= LOCK_LIMIT || ipCount >= LOCK_LIMIT;
}

async function findAdminByEmail(email: string) {
  const db = await getDb();
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
  return rows[0] ?? null;
}

export async function bootstrapSuperAdmin() {
  const db = await getDb();
  const existing = await db.select({ id: adminUsers.id }).from(adminUsers).where(eq(adminUsers.role, "super_admin")).limit(1);
  if (existing[0]) return;
  const email = await getAdminSecret("ADMIN_BOOTSTRAP_EMAIL");
  const password = await getAdminSecret("ADMIN_BOOTSTRAP_PASSWORD");
  if (!email || !password) return;
  if (password.length < 8) return;
  const salt = randomSalt();
  const createdAt = nowIso();
  const id = crypto.randomUUID();
  await db.insert(adminUsers).values({
    id,
    email: normalizeEmail(email),
    name: "Super Admin",
    passwordHash: await hashPassword(password, salt),
    passwordSalt: salt,
    role: "super_admin",
    status: "active",
    createdAt,
    updatedAt: createdAt,
    lastLoginAt: null,
  });
  await writeAdminActivity({
    actorId: id,
    actorEmail: normalizeEmail(email),
    action: "bootstrap_super_admin",
    entityType: "admin_user",
    entityId: id,
    detail: "Created the first Super Admin from environment variables.",
  });
}

export async function loginAdmin(emailInput: string, password: string) {
  await bootstrapSuperAdmin();
  const email = normalizeEmail(emailInput);
  const ip = requestIp();
  if (await isLocked(email, ip)) {
    await writeAdminActivity({
      actorEmail: email,
      action: "login_locked",
      entityType: "admin_session",
      detail: "Login blocked by rate limit.",
    });
    return { error: "Too many login attempts. Try again later." };
  }
  const user = await findAdminByEmail(email);
  const dummyHash = await dummyPasswordHashPromise;
  const passwordOk = user
    ? await verifyPassword(password, user.passwordSalt, user.passwordHash)
    : await verifyPassword(password, dummyPasswordSalt, dummyHash);
  if (user && passwordOk && user.status !== "active") {
    await recordAttempt(email, ip, false);
    await writeAdminActivity({
      actorId: user.id,
      actorEmail: email,
      action: "login_failed",
      entityType: "admin_session",
      detail: "Account deactivated.",
    });
    return { error: "Account deactivated. Contact support." };
  }
  if (!user || !passwordOk || user.status !== "active" || !isAdminRole(user.role)) {
    await recordAttempt(email, ip, false);
    await writeAdminActivity({
      actorId: user?.id ?? null,
      actorEmail: email,
      action: "login_failed",
      entityType: "admin_session",
      detail: "Invalid admin credentials.",
    });
    return { error: GENERIC_LOGIN_ERROR };
  }
  const db = await getDb();
  await db.update(adminUsers).set({ lastLoginAt: nowIso(), updatedAt: nowIso() }).where(eq(adminUsers.id, user.id));
  await createAdminSession(user.id);
  await recordAttempt(email, ip, true);
  await writeAdminActivity({
    actorId: user.id,
    actorEmail: user.email,
    action: "login_success",
    entityType: "admin_session",
    entityId: user.id,
  });
  return { user: { id: user.id, email: user.email, name: user.name, role: user.role } satisfies AdminSessionUser };
}

export async function logoutAdmin() {
  const session = await requireAdminSession();
  await clearAdminSession();
  await writeAdminActivity({
    actorId: session.id,
    actorEmail: session.email,
    action: "logout",
    entityType: "admin_session",
    entityId: session.id,
  });
}

export async function requestAdminPasswordReset(emailInput: string) {
  await bootstrapSuperAdmin();
  const email = normalizeEmail(emailInput);
  const user = await findAdminByEmail(email);
  let localResetPath: string | null = null;
  if (user && user.status === "active") {
    const token = randomToken();
    const db = await getDb();
    await db.insert(adminPasswordResets).values({
      id: crypto.randomUUID(),
      adminUserId: user.id,
      tokenHash: await sha256Hex(token),
      expiresAt: new Date(Date.now() + RESET_MINUTES * 60 * 1000).toISOString(),
      usedAt: null,
      createdAt: nowIso(),
    });
    const path = `/admin/reset/${token}`;
    await writeAdminActivity({
      actorId: user.id,
      actorEmail: user.email,
      action: "password_reset_requested",
      entityType: "admin_user",
      entityId: user.id,
      detail: isLocalDev()
        ? `Email is not connected. Local reset path: ${path}`
        : "Password reset requested. Email delivery is not connected.",
    });
    if (isLocalDev()) localResetPath = path;
  }
  return { message: GENERIC_RESET_MESSAGE, localResetPath };
}

export async function completeAdminPasswordReset(token: string, password: string) {
  if (password.length < 8) return { error: "Use at least 8 characters for the password." };
  const db = await getDb();
  const tokenHash = await sha256Hex(token);
  const rows = await db.select().from(adminPasswordResets).where(eq(adminPasswordResets.tokenHash, tokenHash)).limit(1);
  const reset = rows[0];
  if (!reset || reset.usedAt || reset.expiresAt <= nowIso()) {
    return { error: "This reset link is invalid or has expired." };
  }
  const users = await db.select().from(adminUsers).where(eq(adminUsers.id, reset.adminUserId)).limit(1);
  const user = users[0];
  if (!user || user.status !== "active") return { error: "This reset link is invalid or has expired." };
  const salt = randomSalt();
  await db
    .update(adminUsers)
    .set({
      passwordHash: await hashPassword(password, salt),
      passwordSalt: salt,
      updatedAt: nowIso(),
    })
    .where(eq(adminUsers.id, user.id));
  await db.update(adminPasswordResets).set({ usedAt: nowIso() }).where(eq(adminPasswordResets.id, reset.id));
  await writeAdminActivity({
    actorId: user.id,
    actorEmail: user.email,
    action: "password_reset_completed",
    entityType: "admin_user",
    entityId: user.id,
  });
  return { ok: true as const };
}

function toStaffRecord(row: typeof adminUsers.$inferSelect): AdminStaffRecord | null {
  if (!isAdminRole(row.role) || !isAdminStatus(row.status)) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    status: row.status,
    createdAt: row.createdAt,
    lastLoginAt: row.lastLoginAt,
  };
}

export async function listStaff() {
  await requireAdminSession(["super_admin"]);
  const db = await getDb();
  const rows = await db.select().from(adminUsers).orderBy(desc(adminUsers.createdAt));
  return rows.flatMap((row) => {
    const staff = toStaffRecord(row);
    return staff ? [staff] : [];
  });
}

export async function createStaff(input: { name: string; email: string; password: string; role: AdminRole }) {
  const actor = await requireAdminSession(["super_admin"]);
  const email = normalizeEmail(input.email);
  if (!input.name.trim() || !email) return { error: "Name and email are required." };
  if (input.password.length < 8) return { error: "Use at least 8 characters for the password." };
  if (await findAdminByEmail(email)) return { error: "An admin account with this email already exists." };
  const salt = randomSalt();
  const createdAt = nowIso();
  const id = crypto.randomUUID();
  const db = await getDb();
  await db.insert(adminUsers).values({
    id,
    email,
    name: input.name.trim(),
    passwordHash: await hashPassword(input.password, salt),
    passwordSalt: salt,
    role: input.role,
    status: "active",
    createdAt,
    updatedAt: createdAt,
    lastLoginAt: null,
  });
  await writeAdminActivity({
    actorId: actor.id,
    actorEmail: actor.email,
    action: "staff_created",
    entityType: "admin_user",
    entityId: id,
    detail: `Created ${input.role} account for ${email}.`,
  });
  return { ok: true as const };
}

export async function setStaffStatus(id: string, status: "active" | "suspended") {
  const actor = await requireAdminSession(["super_admin"]);
  if (actor.id === id) return { error: "You cannot change your own staff status." };
  const db = await getDb();
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1);
  const target = rows[0];
  if (!target) return { error: "Staff account not found." };
  if (target.role === "super_admin" && status === "suspended") {
    const activeSupers = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(and(eq(adminUsers.role, "super_admin"), eq(adminUsers.status, "active")));
    if (activeSupers.length <= 1 && target.status === "active") {
      return { error: "Keep at least one active Super Admin." };
    }
  }
  await db.update(adminUsers).set({ status, updatedAt: nowIso() }).where(eq(adminUsers.id, id));
  await writeAdminActivity({
    actorId: actor.id,
    actorEmail: actor.email,
    action: status === "suspended" ? "staff_suspended" : "staff_restored",
    entityType: "admin_user",
    entityId: id,
    detail: `${target.email} is now ${status}.`,
  });
  return { ok: true as const };
}
