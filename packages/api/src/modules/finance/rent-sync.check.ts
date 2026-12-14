/**
 * Self-check for the rent auto-charge scheduler.
 * Run: pnpm --filter @repo/api check:rent
 *
 * Creates a throwaway user, charges 4 calendar days of rent, then verifies:
 *  - one RentCharge + one RENT movement per day
 *  - running again is idempotent (0 new charges)
 *  - the cash balance dropped by amount * days
 */
import { db } from "@repo/database";
import { getBalances, syncRentCharges, utcDay } from "./service";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

function daysAgo(days: number) {
	return new Date(utcDay().getTime() - days * 86_400_000);
}

async function main() {
	const email = `rent-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: {
			id: crypto.randomUUID(),
			name: "Rent Check",
			email,
			appRole: "OWNER",
		},
	});

	try {
		const daily = 25_000;
		await db.rentSetting.create({
			data: {
				userId: user.id,
				amount: daily,
				method: "CASH",
				isActive: true,
				effectiveFrom: daysAgo(3),
			},
		});

		const first = await syncRentCharges();
		const mine = first.results.find((r) => r.userId === user.id);
		assert(mine?.created === 4, `expected 4 charges, got ${mine?.created}`);

		const charges = await db.rentCharge.count({ where: { userId: user.id } });
		assert(charges === 4, `expected 4 rent_charge rows, got ${charges}`);

		const balances = await getBalances(user.id);
		assert(
			balances.cash === -(daily * 4),
			`cash balance expected ${-(daily * 4)}, got ${balances.cash}`,
		);

		const second = await syncRentCharges();
		const again = second.results.find((r) => r.userId === user.id);
		assert(again?.created === 0, `expected idempotent run, got ${again?.created}`);

		const movements = await db.balanceMovement.count({
			where: { userId: user.id, type: "RENT" },
		});
		assert(movements === 4, `expected 4 RENT movements, got ${movements}`);

		// PRD 2.E: a new nominal only applies from its own effective date, so a
		// catch-up for a missed past day keeps the old rate.
		const tomorrow = new Date(utcDay().getTime() + 86_400_000);
		await db.rentSetting.create({
			data: {
				userId: user.id,
				amount: daily * 2,
				method: "CASH",
				isActive: true,
				effectiveFrom: tomorrow,
			},
		});
		await syncRentCharges(tomorrow);
		const future = await db.rentCharge.findFirst({
			where: { userId: user.id, date: tomorrow },
		});
		assert(
			future?.amount === daily * 2,
			`expected the new rate tomorrow, got ${future?.amount}`,
		);
		const oldest = await db.rentCharge.findFirst({
			where: { userId: user.id },
			orderBy: { date: "asc" },
		});
		assert(
			oldest?.amount === daily,
			`expected the old rate to stay historical, got ${oldest?.amount}`,
		);

		const notifications = await db.notification.count({
			where: { userId: user.id, type: "negativeBalance" },
		});
		assert(notifications > 0, "expected a negative-balance notification");

		console.log("OK rent sync: 4 days charged, idempotent on re-run");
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
