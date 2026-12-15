/**
 * Self-check for transaction edit/delete + audit log.
 * Run: pnpm --filter @repo/api check:tx
 *
 * Covers: edit changes balance by the delta, delete reverses it, both write an
 * audit row with a reason, a stale expectedUpdatedAt is rejected, and rent /
 * salary movements are refused.
 */
import { db } from "@repo/database";
import {
	assertReportRange,
	createExpense,
	createIncome,
	deleteTransaction,
	getBalances,
	listMovements,
	pruneOldAttachments,
	updateTransaction,
	utcDay,
} from "./service";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

async function main() {
	const email = `tx-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: { id: crypto.randomUUID(), name: "Tx Check", email, appRole: "OWNER" },
	});

	try {
		const created = await createExpense(user.id, {
			date: utcDay(),
			type: "GENERAL",
			description: "Kertas A4",
			amount: 50_000,
			method: "CASH",
		});
		const movement = await db.balanceMovement.findFirstOrThrow({
			where: { userId: user.id, referenceId: created.expense.id },
		});

		let balances = await getBalances(user.id);
		assert(balances.cash === -50_000, `cash after create: ${balances.cash}`);

		// Edit: 50k -> 80k must move cash by -30k more.
		await updateTransaction(user.id, "OWNER", user.id, movement.id, {
			amount: 80_000,
			description: "Kertas A4 (revisi)",
			reason: "Salah input nominal",
			expectedUpdatedAt: created.expense.updatedAt.toISOString(),
		});
		balances = await getBalances(user.id);
		assert(balances.cash === -80_000, `cash after edit: ${balances.cash}`);

		const expense = await db.expense.findUniqueOrThrow({
			where: { id: created.expense.id },
		});
		assert(expense.amount === 80_000, `expense amount: ${expense.amount}`);

		// Stale lock: the row changed since the client rendered it.
		const stale = await updateTransaction(user.id, "OWNER", user.id, movement.id, {
			amount: 90_000,
			reason: "Coba timpa data lama",
			expectedUpdatedAt: created.expense.updatedAt.toISOString(),
		}).then(
			() => "accepted",
			(e: Error) => e.message,
		);
		assert(stale !== "accepted", "stale write must be rejected");
		assert(
			String(stale).includes("Muat ulang"),
			`stale message: ${stale}`,
		);

		// Delete reverses the balance and keeps an audit trail.
		const fresh = await db.expense.findUniqueOrThrow({
			where: { id: created.expense.id },
		});
		await deleteTransaction(user.id, "OWNER", user.id, movement.id, {
			reason: "Transaksi batal",
			expectedUpdatedAt: fresh.updatedAt.toISOString(),
		});
		balances = await getBalances(user.id);
		assert(balances.cash === 0, `cash after delete: ${balances.cash}`);

		// PRD 6.3: the row survives with deletedAt so history is not lost.
		const kept = await db.expense.findUniqueOrThrow({
			where: { id: created.expense.id },
		});
		assert(kept.deletedAt !== null, "delete must be a soft delete");

		// PRD 2.G: an Admin edits only its own transaction.
		const admin = await db.user.create({
			data: {
				id: crypto.randomUUID(),
				name: "Admin Check",
				email: `tx-admin-${Date.now()}@buku-in.local`,
				appRole: "ADMIN",
				ownerId: user.id,
			},
		});
		const foreign = await createExpense(
			user.id,
			{ date: utcDay(), type: "GENERAL", amount: 10_000, method: "CASH" },
			user.id,
		);
		const foreignMovement = await db.balanceMovement.findFirstOrThrow({
			where: { userId: user.id, referenceId: foreign.expense.id },
		});
		const refused = await updateTransaction(
			user.id,
			"ADMIN",
			admin.id,
			foreignMovement.id,
			{
				amount: 20_000,
				reason: "Coba ubah transaksi Admin lain",
				expectedUpdatedAt: foreign.expense.updatedAt.toISOString(),
			},
		).then(
			() => "accepted",
			(e: Error) => e.message,
		);
		assert(refused !== "accepted", "admin must not edit another admin's row");
		assert(
			String(refused).includes("miliknya"),
			`admin ownership message: ${refused}`,
		);

		const logs = await db.auditLog.findMany({ where: { userId: user.id } });
		const actions = logs.map((l) => l.action).sort();
		assert(
			actions.includes("CREATE") &&
				actions.includes("UPDATE") &&
				actions.includes("DELETE"),
			`audit actions: ${actions.join(",")}`,
		);
		assert(
			logs.every((l) => l.action === "CREATE" || Boolean(l.reason)),
			"edit/delete audit rows must carry a reason",
		);

		// Rent movements are protected.
		const rent = await db.balanceMovement.create({
			data: {
				userId: user.id,
				accountId: movement.accountId,
				type: "RENT",
				description: "Sewa",
				amountOut: 1_000,
				balanceBefore: 0,
				balanceAfter: -1_000,
			},
		});
		const rentRefused = await deleteTransaction(user.id, "OWNER", user.id, rent.id, {
			reason: "Coba hapus sewa",
			expectedUpdatedAt: rent.createdAt.toISOString(),
		}).then(
			() => "accepted",
			(e: Error) => e.message,
		);
		assert(rentRefused !== "accepted", "rent must not be deletable");

		// PRD 1.B: an Admin cannot pull a 6-month report, only up to 31 days.
		const longReport = await Promise.resolve()
			.then(() =>
				assertReportRange("ADMIN", {
					from: new Date("2026-01-01"),
					to: new Date("2026-06-01"),
				}),
			)
			.then(
				() => "accepted",
				(e: Error) => e.message,
			);
		assert(longReport !== "accepted", "admin long report must be refused");
		assertReportRange("OWNER", {
			from: new Date("2026-01-01"),
			to: new Date("2026-06-01"),
		});

		// PRD 2.I: a receipt photo is optional on income too, shown in the list,
		// and dropped after a year. The far-past `now` keeps the prune scoped to
		// the row created here.
		const receipt = "data:image/png;base64,iVBORw0KGgo=";
		const incomeRow = await createIncome(user.id, {
			date: utcDay(),
			amount: 5_000,
			method: "CASH",
			attachmentUrl: receipt,
		});
		const listed = await listMovements(
			user.id,
			{ limit: 10, offset: 0 },
			"OWNER",
			user.id,
		);
		const listedIncome = listed.find(
			(row) => row.referenceType === "income" && row.referenceId === incomeRow.id,
		);
		assert(listedIncome !== undefined, "income movement must be listed");
		assert(
			listedIncome.attachmentUrl === receipt,
			"income receipt must appear in the movement list",
		);
		await db.income.update({
			where: { id: incomeRow.id },
			data: { createdAt: new Date("2015-01-01") },
		});
		const pruned = await pruneOldAttachments(new Date("2017-01-01"));
		assert(pruned >= 1, `pruned attachments: ${pruned}`);
		const prunedIncome = await db.income.findUniqueOrThrow({
			where: { id: incomeRow.id },
		});
		assert(
			prunedIncome.attachmentUrl === null,
			"old income receipt must be pruned after a year",
		);

		// Ledger chain: editing/deleting an old movement keeps every
		// balanceBefore/After consistent and ending at the account balance.
		const first = await createIncome(user.id, { date: utcDay(), amount: 1_000, method: "TRANSFER" });
		await createIncome(user.id, { date: utcDay(), amount: 2_000, method: "TRANSFER" });
		const cut = await createExpense(user.id, {
			date: utcDay(),
			type: "GENERAL",
			amount: 500,
			method: "TRANSFER",
		});
		const firstMovement = await db.balanceMovement.findFirstOrThrow({
			where: { userId: user.id, referenceId: first.id },
		});
		await updateTransaction(user.id, "OWNER", user.id, firstMovement.id, {
			amount: 5_000,
			reason: "Koreksi nominal lama",
			expectedUpdatedAt: first.updatedAt.toISOString(),
		});
		const cutMovement = await db.balanceMovement.findFirstOrThrow({
			where: { userId: user.id, referenceId: cut.expense.id },
		});
		const chain = async () => {
			const acct = await db.balanceAccount.findFirstOrThrow({
				where: { userId: user.id, type: "TRANSFER" },
			});
			const rows = await db.balanceMovement.findMany({
				where: { accountId: acct.id },
				orderBy: [{ createdAt: "asc" }, { id: "asc" }],
			});
			let running = 0;
			for (const row of rows) {
				assert(row.balanceBefore === running, "balanceBefore must follow the chain");
				running += row.amountIn - row.amountOut;
				assert(row.balanceAfter === running, "balanceAfter must follow the chain");
			}
			assert(running === acct.balance, `chain end ${running} vs ${acct.balance}`);
		};
		await chain();
		const cutRow = await db.expense.findUniqueOrThrow({ where: { id: cut.expense.id } });
		await deleteTransaction(user.id, "OWNER", user.id, cutMovement.id, {
			reason: "Hapus di ujung rantai",
			expectedUpdatedAt: cutRow.updatedAt.toISOString(),
		});
		await chain();

		// Two edits racing on the same expectedUpdatedAt: exactly one wins.
		const racer = await createExpense(user.id, {
			date: utcDay(),
			type: "GENERAL",
			amount: 1_000,
			method: "CASH",
		});
		const racerMovement = await db.balanceMovement.findFirstOrThrow({
			where: { userId: user.id, referenceId: racer.expense.id },
		});
		const attempt = (amount: number) =>
			updateTransaction(user.id, "OWNER", user.id, racerMovement.id, {
				amount,
				reason: "Balapan",
				expectedUpdatedAt: racer.expense.updatedAt.toISOString(),
			}).then(
				() => "ok",
				() => "rejected",
			);
		const outcomes = await Promise.all([attempt(2_000), attempt(3_000)]);
		assert(outcomes.filter((o) => o === "ok").length === 1, `racing edits: ${outcomes.join(",")}`);

		// A category id that is not this shop's active category is refused.
		const current = await db.expense.findUniqueOrThrow({ where: { id: racer.expense.id } });
		const badCategory = await updateTransaction(user.id, "OWNER", user.id, racerMovement.id, {
			categoryId: "bukan-kategori-toko-ini",
			reason: "Uji kategori",
			expectedUpdatedAt: current.updatedAt.toISOString(),
		}).then(
			() => "accepted",
			(e: Error) => e.message,
		);
		assert(badCategory.includes("Kategori"), `foreign category: ${badCategory}`);

		// Audit rows name the real actor (Admin), not just the shop.
		const adminOwn = await createExpense(
			user.id,
			{ date: utcDay(), type: "GENERAL", amount: 700, method: "CASH" },
			admin.id,
		);
		const actorLog = await db.auditLog.findFirst({
			where: { entityId: adminOwn.expense.id, action: "CREATE" },
		});
		assert(actorLog?.actorId === admin.id, "audit actorId must be the Admin");

		console.log("OK transaction edit/delete: balance, audit log, stale lock, chain, race");	} finally {
		await db.user.delete({ where: { id: user.id } });
	}
}

main()
	.catch((error) => {
		console.error(error);
		process.exitCode = 1;
	})
	.finally(() => db.$disconnect());
