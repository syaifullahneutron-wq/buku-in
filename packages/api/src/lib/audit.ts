import type { $Enums, Prisma } from "@repo/database";

type Tx = Prisma.TransactionClient;

type AuditEntry = {
	action: $Enums.AuditAction;
	entity: string;
	entityId?: string | null;
	oldValues?: unknown;
	newValues?: unknown;
	reason?: string | null;
	// Defaults to the shop owner; pass the Admin's id when an Admin acts.
	actorId?: string | null;
};

// Accepts a tx so the audit row commits with the change it describes.
export async function writeAuditTx(
	tx: Tx,
	userId: string,
	entry: AuditEntry,
) {
	await tx.auditLog.create({
		data: {
			userId,
			actorId: entry.actorId ?? userId,
			action: entry.action,
			entity: entry.entity,
			entityId: entry.entityId ?? null,
			oldValues: (entry.oldValues ?? undefined) as Prisma.InputJsonValue,
			newValues: (entry.newValues ?? undefined) as Prisma.InputJsonValue,
			reason: entry.reason ?? null,
		},
	});
}
