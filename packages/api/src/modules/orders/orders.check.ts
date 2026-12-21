/**
 * Self-check for customer orders + losses.
 * Run: pnpm --filter @repo/api check:orders
 *
 * Covers: pending orders stay out of balances/report, paying an order books
 * income on the order's date + shift, cancelling creates an automatic loss,
 * manual losses can be edited/deleted, auto losses cannot, and orders can be
 * added to a shift whose recap already exists.
 */
import { db } from "@repo/database";
import { getBalances, getReport, createShiftRecap, utcDay } from "../finance/service";
import { cancelOrder, listOrders, payOrder } from "./service";
import { createLoss, deleteLoss, updateLoss } from "../losses/service";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

async function main() {
	const email = `orders-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: { id: crypto.randomUUID(), name: "Orders Check", email, appRole: "OWNER" },
	});

	try {
		const date = utcDay();
		const range = { from: date, to: date };

		const recap = await createShiftRecap(
			user.id,
			{
				date,
				shift: "PAGI",
				cashIncome: 100_000,
				transferIncome: 0,
				orders: [
					{ description: "Fotokopi 50 lembar", amount: 15_000 },
					{ description: "Cetak spanduk", amount: 25_000 },
				],
			},
			user.id,
		);
		assert(recap.recapCreated && recap.ordersCreated === 2, "recap + 2 orders saved");

		let balances = await getBalances(user.id);
		assert(balances.cash === 100_000, `pending orders must not touch cash: ${balances.cash}`);
		assert(balances.transfer === 0, `pending orders must not touch transfer: ${balances.transfer}`);

		let report = await getReport(user.id, range);
		assert(report.orders.pendingCount === 2, `pending count: ${report.orders.pendingCount}`);
		assert(report.orders.pendingAmount === 40_000, `pending amount: ${report.orders.pendingAmount}`);
		assert(report.shift.pagi === 100_000, `shift pagi before pay: ${report.shift.pagi}`);
		assert(report.loss.total === 0, `loss before cancel: ${report.loss.total}`);

		const pending = await listOrders(user.id, "PENDING");
		assert(pending.length === 2, `pending list: ${pending.length}`);
		const paidTarget = pending.find((row) => row.amount === 15_000)!;
		const cancelTarget = pending.find((row) => row.amount === 25_000)!;

		await payOrder(user.id, user.id, paidTarget.id, { method: "TRANSFER" });
		balances = await getBalances(user.id);
		assert(balances.transfer === 15_000, `transfer after pay: ${balances.transfer}`);
		assert(balances.cash === 100_000, `cash after pay: ${balances.cash}`);

		const paidIncome = await db.income.findFirstOrThrow({
			where: { userId: user.id, referenceId: paidTarget.id },
		});
		assert(paidIncome.type === "SHIFT", `income type: ${paidIncome.type}`);
		assert(paidIncome.shift === "PAGI", `income shift: ${paidIncome.shift}`);
		assert(
			paidIncome.date.getTime() === date.getTime(),
			`income date must be the order date: ${paidIncome.date.toISOString()}`,
		);

		report = await getReport(user.id, range);
		assert(report.totalIncome === 115_000, `total income after pay: ${report.totalIncome}`);
		assert(report.shift.pagi === 115_000, `shift pagi after pay: ${report.shift.pagi}`);
		assert(report.orders.pendingCount === 1, `pending count after pay: ${report.orders.pendingCount}`);

		await cancelOrder(user.id, user.id, cancelTarget.id);
		balances = await getBalances(user.id);
		assert(balances.cash === 100_000, `cancel must not change cash: ${balances.cash}`);
		assert(balances.transfer === 15_000, `cancel must not change transfer: ${balances.transfer}`);

		report = await getReport(user.id, range);
		assert(report.orders.cancelledCount === 1, `cancelled count: ${report.orders.cancelledCount}`);
		assert(report.orders.cancelledAmount === 25_000, `cancelled amount: ${report.orders.cancelledAmount}`);
		assert(report.loss.auto === 25_000, `auto loss: ${report.loss.auto}`);
		assert(report.loss.total === 25_000, `total loss: ${report.loss.total}`);
		assert(report.totalIncome === 115_000, `loss must not reduce income: ${report.totalIncome}`);

		const autoLoss = await db.loss.findFirstOrThrow({
			where: { userId: user.id, orderId: cancelTarget.id },
		});
		const autoEdit = await updateLoss(user.id, user.id, autoLoss.id, { amount: 1 })
			.then(() => "accepted")
			.catch((e: Error) => e.message);
		assert(String(autoEdit).includes("otomatis"), `auto loss edit: ${autoEdit}`);

		const manual = await createLoss(user.id, user.id, {
			date,
			description: "Kertas rusak",
			amount: 10_000,
		});
		await updateLoss(user.id, user.id, manual.id, { amount: 12_000 });
		report = await getReport(user.id, range);
		assert(report.loss.manual === 12_000, `manual loss: ${report.loss.manual}`);
		assert(report.loss.total === 37_000, `total loss with manual: ${report.loss.total}`);

		await deleteLoss(user.id, user.id, manual.id);
		report = await getReport(user.id, range);
		assert(report.loss.total === 25_000, `total loss after delete: ${report.loss.total}`);

		// Adding an order to an existing recap must not create a second recap.
		const extra = await createShiftRecap(
			user.id,
			{
				date,
				shift: "PAGI",
				cashIncome: 0,
				transferIncome: 0,
				orders: [{ description: "Jilid", amount: 5_000 }],
			},
			user.id,
		);
		assert(!extra.recapCreated && extra.ordersCreated === 1, "extra order on existing recap");
		balances = await getBalances(user.id);
		assert(balances.cash === 100_000, `extra pending order must not touch cash: ${balances.cash}`);
		const afterExtra = await listOrders(user.id, "PENDING");
		assert(afterExtra.length === 1 && afterExtra[0]?.amount === 5_000, "new pending order listed");

		// Double processing is refused.
		const again = await payOrder(user.id, user.id, cancelTarget.id, { method: "CASH" })
			.then(() => "accepted")
			.catch((e: Error) => e.message);
		assert(again !== "accepted", "cancelled order must not be payable");

		console.log("OK orders/losses: pending, pay, cancel, manual loss, report");
	} finally {
		await db.user.delete({ where: { id: user.id } });
	}
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => db.$disconnect());
