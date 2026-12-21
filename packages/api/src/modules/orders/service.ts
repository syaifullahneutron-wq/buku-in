import { db } from "@repo/database";
import type { OrderPayData } from "@repo/validations/finance";
import { writeAuditTx } from "../../lib/audit";
import { fail } from "../../lib/http";
import { applyMovementTx } from "../finance/service";

export type OrderStatusFilter = "PENDING" | "PAID" | "CANCELLED";

export async function listOrders(
	userId: string,
	status: OrderStatusFilter = "PENDING",
) {
	return db.order.findMany({
		where: { userId, status },
		orderBy: [{ date: "desc" }, { shift: "asc" }, { createdAt: "asc" }],
	});
}

/**
 * ACC: the order becomes income on the date + shift that worked it, regardless
 * of when it is paid, and the chosen Cash/Transfer balance goes up.
 */
export async function payOrder(
	userId: string,
	actorId: string,
	id: string,
	data: OrderPayData,
) {
	return db.$transaction(async (tx) => {
		const order = await tx.order.findFirst({ where: { id, userId } });
		if (!order) fail(404, "Pesanan tidak ditemukan");
		if (order.status !== "PENDING") fail(400, "Pesanan sudah diproses");

		const updated = await tx.order.updateMany({
			where: { id, userId, status: "PENDING" },
			data: { status: "PAID", method: data.method, paidAt: new Date() },
		});
		if (updated.count !== 1) fail(409, "Pesanan sudah diproses");

		const income = await tx.income.create({
			data: {
				userId,
				type: "SHIFT",
				date: order.date,
				shift: order.shift,
				description: order.description,
				amount: order.amount,
				method: data.method,
				referenceId: order.id,
				createdById: order.createdById ?? actorId,
			},
		});
		await applyMovementTx(tx, userId, data.method, {
			type: "INCOME",
			description: order.description,
			amountIn: order.amount,
			referenceId: income.id,
			referenceType: "income",
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "UPDATE",
			entity: "order",
			entityId: order.id,
			oldValues: { status: "PENDING" },
			newValues: { status: "PAID", method: data.method, incomeId: income.id },
		});
		return tx.order.findUniqueOrThrow({ where: { id: order.id } });
	});
}

/** Hangus: the order is cancelled and its selling price becomes an automatic loss. */
export async function cancelOrder(userId: string, actorId: string, id: string) {
	return db.$transaction(async (tx) => {
		const order = await tx.order.findFirst({ where: { id, userId } });
		if (!order) fail(404, "Pesanan tidak ditemukan");
		if (order.status !== "PENDING") fail(400, "Pesanan sudah diproses");

		const updated = await tx.order.updateMany({
			where: { id, userId, status: "PENDING" },
			data: { status: "CANCELLED" },
		});
		if (updated.count !== 1) fail(409, "Pesanan sudah diproses");

		const loss = await tx.loss.create({
			data: {
				userId,
				date: order.date,
				description: `Pesanan hangus: ${order.description}`,
				amount: order.amount,
				source: "ORDER",
				orderId: order.id,
				createdById: order.createdById ?? actorId,
			},
		});
		await writeAuditTx(tx, userId, {
			actorId,
			action: "UPDATE",
			entity: "order",
			entityId: order.id,
			oldValues: { status: "PENDING" },
			newValues: { status: "CANCELLED", lossId: loss.id },
		});
		return tx.order.findUniqueOrThrow({ where: { id: order.id } });
	});
}
