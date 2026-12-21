/**
 * Self-check for payroll pay + cancel.
 * Run: pnpm --filter @repo/api check:payroll
 *
 * Covers: paying a period takes the net salary out of the chosen account,
 * cancelling puts it back through a reversal, and the period returns to Draft.
 */
import { db } from "@repo/database";
import {
	cancelPayrollPayment,
	createEmployee,
	createPayrollPeriod,
	deleteEmployee,
	listPayrollPeriods,
	payPayrollPeriod,
	savePayrollRule,
	submitPayrollPeriod,
} from "./service";
import { createShiftRecap, getBalances, utcDay } from "../finance/service";

function assert(condition: unknown, message: string): asserts condition {
	if (!condition) throw new Error(`FAILED: ${message}`);
}

async function main() {
	const email = `payroll-check-${Date.now()}@buku-in.local`;
	const user = await db.user.create({
		data: { id: crypto.randomUUID(), name: "Payroll Check", email, appRole: "OWNER" },
	});

	try {
		const employee = await createEmployee(user.id, {
			fullName: "Budi",
			baseSalary: 100_000,
			shift: "PAGI",
			status: "ACTIVE",
		});
		await savePayrollRule(user.id, {
			bonusOnTime: 10_000,
			bonusOnTimeMinDays: 1,
			deductLate: 5_000,
			deductAbsent: 25_000,
			deductLeave: 7_000,
			deductSick: 0,
			deductHoliday: 0,
			targetPagi: 0,
			targetMalam: 0,
			bonusDailyTarget: 0,
		});
		const attendanceImport = await db.attendanceImport.create({
			data: {
				userId: user.id,
				fileName: "absensi.xlsx",
				fileUrl: "memory",
				periodStart: utcDay(),
				periodEnd: utcDay(),
			},
		});
		await db.attendanceRecord.createMany({
			data: [
				{
					importId: attendanceImport.id,
					employeeId: employee.id,
					date: utcDay(),
					statusKehadiran: "Hadir",
					statusKetepatan: "Tepat Waktu",
					shift: "Pagi",
					isMapped: true,
				},
				{
					importId: attendanceImport.id,
					employeeId: employee.id,
					date: utcDay(),
					statusKehadiran: "Hadir",
					statusKetepatan: "Terlambat",
					isMapped: true,
				},
				{
					importId: attendanceImport.id,
					employeeId: employee.id,
					date: utcDay(),
					statusKehadiran: "Izin",
					isMapped: true,
				},
			],
		});
		const period = await createPayrollPeriod(user.id, {
			startDate: utcDay(),
			endDate: utcDay(),
		});
		// 1 on-time (+10k), 1 late (-5k), 1 izin (-7k) from the configured rule.
		assert(period.totalNet === 98_000, `totalNet: ${period.totalNet}`);
		assert(period.totalBonus === 10_000, `totalBonus: ${period.totalBonus}`);
		assert(period.totalDeduct === 12_000, `totalDeduct: ${period.totalDeduct}`);

		// PRD 3.F: the Owner's minimum on-time days can withhold the bonus.
		await savePayrollRule(user.id, {
			bonusOnTime: 10_000,
			bonusOnTimeMinDays: 5,
			deductLate: 5_000,
			deductAbsent: 25_000,
			deductLeave: 7_000,
			deductSick: 0,
			deductHoliday: 0,
			targetPagi: 0,
			targetMalam: 0,
			bonusDailyTarget: 0,
		});
		const withheld = await createPayrollPeriod(user.id, {
			startDate: utcDay(),
			endDate: utcDay(),
		});
		assert(withheld.totalBonus === 0, `withheld bonus: ${withheld.totalBonus}`);

		await submitPayrollPeriod(user.id, period.id);
		const paid = await payPayrollPeriod(user.id, period.id, "CASH");
		const afterPay = await getBalances(user.id);
		assert(afterPay.cash === -98_000, `cash after pay: ${afterPay.cash}`);
		assert(paid.negative, "paying with empty cash must report negative");

		// Two concurrent pay clicks on an already-paid period: no money moves.
		const again = await Promise.all([
			payPayrollPeriod(user.id, period.id, "CASH").then(() => 1, () => 0),
			payPayrollPeriod(user.id, period.id, "CASH").then(() => 1, () => 0),
		]);
		assert(again[0] + again[1] === 0, `paid period paid again: ${again}`);
		assert((await getBalances(user.id)).cash === -98_000, "double pay moved money");
		const salaryExpense = await db.expense.count({
			where: { userId: user.id, referenceId: period.id, deletedAt: null },
		});
		assert(salaryExpense === 1, `salary expense linked to period: ${salaryExpense}`);

		const cancelled = await cancelPayrollPayment(user.id, period.id, {
			reason: "Transfer gagal",
		});
		const afterCancel = await getBalances(user.id);
		assert(afterCancel.cash === 0, `cash after cancel: ${afterCancel.cash}`);
		assert(
			cancelled.period.status === "DRAFT",
			`status after cancel: ${cancelled.period.status}`,
		);

		const leftover = await db.expense.count({
			where: { userId: user.id, referenceId: period.id, deletedAt: null },
		});
		assert(leftover === 0, `salary expense must leave reports after cancel: ${leftover}`);

		const payment = await db.payrollPayment.findFirstOrThrow({
			where: { periodId: period.id },
		});
		assert(
			payment.reversalReason === "Transfer gagal",
			"reversal reason must be stored",
		);

		const accepted = await cancelPayrollPayment(user.id, period.id, {
			reason: "Dua kali",
		}).then(
			() => "accepted",
			(e: Error) => e.message,
		);
		assert(accepted !== "accepted", "a Draft period must not be cancelled again");

		// PRD 3.E: shift targets compare against recap + customer orders (pending
		// orders count too; hangus orders do not).
		await savePayrollRule(user.id, {
			bonusOnTime: 10_000,
			bonusOnTimeMinDays: 1,
			deductLate: 5_000,
			deductAbsent: 25_000,
			deductLeave: 7_000,
			deductSick: 0,
			deductHoliday: 0,
			targetPagi: 50_000,
			targetMalam: 40_000,
			bonusDailyTarget: 20_000,
		});
		await createShiftRecap(user.id, {
			date: utcDay(),
			shift: "PAGI",
			cashIncome: 30_000,
			transferIncome: 0,
			orders: [{ description: "Fotokopi", amount: 25_000 }],
		});
		await db.order.create({
			data: {
				userId: user.id,
				date: utcDay(),
				shift: "PAGI",
				description: "Hangus",
				amount: 20_000,
				status: "CANCELLED",
			},
		});
		const withTargets = await listPayrollPeriods(user.id);
		const today = withTargets.find((p) => p.id === period.id);
		assert(today?.targets !== undefined, "period must carry targets");
		assert(
			today.targets.PAGI.actual === 55_000,
			`PAGI actual: ${today.targets.PAGI.actual}`,
		);
		assert(
			today.targets.PAGI.actual >= today.targets.PAGI.target,
			"PAGI target must show as reached",
		);
		assert(
			today.targets.MALAM.actual === 0,
			`MALAM actual: ${today.targets.MALAM.actual}`,
		);

		// PRD 3.E bonus: one present PAGI day hit the 50k target, so the item
		// must carry the daily-target bonus. An absent day never earns it.
		const targetPeriod = await createPayrollPeriod(user.id, {
			startDate: utcDay(),
			endDate: utcDay(),
		});
		const budi = targetPeriod.items.find((i) => i.employeeId === employee.id);
		assert(budi?.bonusTarget === 20_000, `daily target bonus: ${budi?.bonusTarget}`);
		assert(
			targetPeriod.totalNet === budi.netSalary,
			`bonus must reach the net: ${targetPeriod.totalNet}`,
		);
		const absentOnly = await createEmployee(user.id, {
			fullName: "Sari",
			baseSalary: 0,
			shift: "PAGI",
			status: "ACTIVE",
		});
		await db.attendanceRecord.create({
			data: {
				importId: attendanceImport.id,
				employeeId: absentOnly.id,
				date: utcDay(),
				shift: "PAGI",
				statusKehadiran: "Alpa",
				isMapped: true,
			},
		});
		const absentPeriod = await createPayrollPeriod(user.id, {
			startDate: utcDay(),
			endDate: utcDay(),
		});
		const sari = absentPeriod.items.find((i) => i.employeeId === absentOnly.id);
		assert(sari?.bonusTarget === 0, `absent day bonus: ${sari?.bonusTarget}`);
		await deleteEmployee(user.id, absentOnly.id);

		// PRD 3.A: deleting an employee only deactivates it.
		await deleteEmployee(user.id, employee.id);
		const kept = await db.employee.findUniqueOrThrow({ where: { id: employee.id } });
		assert(kept.status === "INACTIVE", `employee status: ${kept.status}`);

		console.log("OK payroll pay/cancel: balance, reversal, double pay, deactivate");
	} finally {
		await db.user.delete({ where: { id: user.id } });
	}
}

main()
	.catch((error) => {
		console.error(error);
		process.exit(1);
	})
	.finally(() => db.$disconnect());