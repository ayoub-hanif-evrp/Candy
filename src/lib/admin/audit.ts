import { prisma } from "@/lib/db";

export async function writeAudit(params: {
  actorId?: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  changedFields?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      summary: params.summary,
      changedFields: JSON.stringify(params.changedFields ?? {}),
    },
  });
}
