import { getDb } from "@/server/db";
import { adminActivityLog } from "@/server/schema";

export async function writeAdminActivity(input: {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  detail?: string | null;
}) {
  const db = await getDb();
  await db.insert(adminActivityLog).values({
    id: crypto.randomUUID(),
    actorId: input.actorId ?? null,
    actorEmail: input.actorEmail ?? null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId ?? null,
    detail: input.detail ?? null,
    createdAt: new Date().toISOString(),
  });
}
