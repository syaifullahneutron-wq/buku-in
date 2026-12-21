import { db } from "@repo/database";
import type { LossInputData, LossUpdateData } from "@repo/validations/finance";
import { writeAuditTx } from "../../lib/audit";
import { fail } from "../../lib/http";
import { utcDay } from "../finance/service";

export async function listLosses(userId: string) {
	return db.loss.findMany({
		where: { userId },
		orderBy: [{ date: "desc" }, { createdAt: "desc" }],
	});
}

export async function createLoss(
	userId: string,
	actorId: string,
	data: LossInputData,
) {
	return db.$transaction(async (tx) => {
		const loss = await tx.loss.create({
			data: {
				userId,
				date: utcDay(data.date),
				description: data.description,
				amount: data.amount,
				source: "MANUAL",
				createdById: actorId,
			},
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "CREATE",
			entity: "loss",
			entityId: loss.id,
			newValues: { date: loss.date.toISOString(), amount: loss.amount },
		});
		return loss;
	});
}

async function findManualLoss(userId: string, id: string) {
	const loss = await db.loss.findFirst({ where: { id, userId } });
	if (!loss) fail(404, "Catatan rugi tidak ditemukan");
	if (loss.source !== "MANUAL") {
		fail(400, "Rugi otomatis dari pesanan hangus tidak dapat diubah atau dihapus");
	}
	return loss;
}

export async function updateLoss(
	userId: string,
	actorId: string,
	id: string,
	data: LossUpdateData,
) {
	const existing = await findManualLoss(userId, id);
	return db.$transaction(async (tx) => {
		const loss = await tx.loss.update({
			where: { id },
			data: {
				date: data.date ? utcDay(data.date) : undefined,
				description: data.description,
				amount: data.amount,
			},
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "UPDATE",
			entity: "loss",
			entityId: loss.id,
			oldValues: {
				date: existing.date.toISOString(),
				description: existing.description,
				amount: existing.amount,
			},
			newValues: {
				date: loss.date.toISOString(),
				description: loss.description,
				amount: loss.amount,
			},
		});
		return loss;
	});
}

export async function deleteLoss(userId: string, actorId: string, id: string) {
	const existing = await findManualLoss(userId, id);
	return db.$transaction(async (tx) => {
		await tx.loss.delete({ where: { id } });
		await writeAuditTx(tx, userId, {
			actorId,
			action: "DELETE",
			entity: "loss",
			entityId: existing.id,
			oldValues: {
				date: existing.date.toISOString(),
				description: existing.description,
				amount: existing.amount,
			},
		});
		return { deleted: true };
	});
}
