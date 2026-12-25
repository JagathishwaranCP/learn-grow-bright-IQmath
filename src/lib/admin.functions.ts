import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { isAdminRole } from "@/lib/admin-types";

const loginSchema = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

const emailSchema = z.object({
  email: z.string().min(1),
});

const resetSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(1),
});

const staffSchema = z.object({
  name: z.string().min(1),
  email: z.string().min(1),
  password: z.string().min(1),
  role: z.string().min(1),
});

const staffStatusSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["active", "suspended"]),
});

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(async () => {
  const { bootstrapSuperAdmin } = await import("@/server/admin-auth");
  const { readAdminSession } = await import("@/server/admin-session");
  await bootstrapSuperAdmin();
  return readAdminSession();
});

export const loginAdminFn = createServerFn({ method: "POST" })
  .validator(loginSchema)
  .handler(async ({ data }) => {
    const { loginAdmin } = await import("@/server/admin-auth");
    return loginAdmin(data.email, data.password);
  });

export const logoutAdminFn = createServerFn({ method: "POST" }).handler(async () => {
  const { logoutAdmin } = await import("@/server/admin-auth");
  await logoutAdmin();
  return { ok: true as const };
});

export const requestAdminResetFn = createServerFn({ method: "POST" })
  .validator(emailSchema)
  .handler(async ({ data }) => {
    const { requestAdminPasswordReset } = await import("@/server/admin-auth");
    return requestAdminPasswordReset(data.email);
  });

export const completeAdminResetFn = createServerFn({ method: "POST" })
  .validator(resetSchema)
  .handler(async ({ data }) => {
    const { completeAdminPasswordReset } = await import("@/server/admin-auth");
    return completeAdminPasswordReset(data.token, data.password);
  });

export const listStaffFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listStaff } = await import("@/server/admin-auth");
  return listStaff();
});

export const createStaffFn = createServerFn({ method: "POST" })
  .validator(staffSchema)
  .handler(async ({ data }) => {
    if (!isAdminRole(data.role)) return { error: "Choose a valid admin role." };
    const { createStaff } = await import("@/server/admin-auth");
    return createStaff({ ...data, role: data.role });
  });

export const setStaffStatusFn = createServerFn({ method: "POST" })
  .validator(staffStatusSchema)
  .handler(async ({ data }) => {
    const { setStaffStatus } = await import("@/server/admin-auth");
    return setStaffStatus(data.id, data.status);
  });
