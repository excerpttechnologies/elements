import { prisma } from "@/lib/db";

type Actor = { id: string; email?: string | null };

export async function recordAudit(
  actor: Actor,
  action: string,
  entityType: string,
  entityId: string,
  detail?: string,
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actor.id,
        actorEmail: actor.email ?? null,
        action,
        entityType,
        entityId,
        detail: detail ?? null,
      },
    });
  } catch (error) {
    console.error(
      "Audit log write failed:",
      error instanceof Error ? error.message : "unknown error",
    );
  }
}
