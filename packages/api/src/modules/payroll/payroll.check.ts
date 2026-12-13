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
	payPayrollPeriod,
	savePayrollRule,
	submitPayrollPeriod,
} from "./service";
import { getBalances, utcDay } from "../finance/service";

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
			status: "ACTIVE",
		});
		await savePayrollRule(user.id, {
			bonusOnTime: 10_000,
			deductLate: 5_000,
			deductAbsent: 25_000,
			targetPagi: 0,
			targetMalam: 0,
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
			],
		});
		const period = await createPayrollPeriod(user.id, {
			startDate: utcDay(),
			endDate: utcDay(),
		});
		// 1 on-time day (+10k), 1 late day (-5k) from the configured rule.
		assert(period.totalNet === 105_000, `totalNet: ${period.totalNet}`);
		assert(period.totalBonus === 10_000, `totalBonus: ${period.totalBonus}`);
		assert(period.totalDeduct === 5_000, `totalDeduct: ${period.totalDeduct}`);

		await submitPayrollPeriod(user.id, period.id);
		const paid = await payPayrollPeriod(user.id, period.id, "CASH");
		const afterPay = await getBalances(user.id);
		assert(afterPay.cash === -105_000, `cash after pay: ${afterPay.cash}`);
		assert(paid.negative, "paying with empty cash must report negative");

		const cancelled = await cancelPayrollPayment(user.id, period.id, {
			reason: "Transfer gagal",
		});
		const afterCancel = await getBalances(user.id);
		assert(afterCancel.cash === 0, `cash after cancel: ${afterCancel.cash}`);
		assert(
			cancelled.period.status === "DRAFT",
			`status after cancel: ${cancelled.period.status}`,
		);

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

		console.log("OK payroll pay/cancel: balance, reversal reason, status lock");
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