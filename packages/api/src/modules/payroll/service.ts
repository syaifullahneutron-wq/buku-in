import { db } from "@repo/database";
import type {
	AttendanceImportInputData,
	AttendanceRecordInputData,
	EmployeeInputData,
	PayrollItemUpdateData,
	PayrollPeriodInputData,
} from "@repo/validations/payroll";
import { fail } from "../../lib/http";
import { writeAuditTx } from "../../lib/audit";
import { applyMovementTx, ensureAccountTx } from "../finance/service";
import { utcDay } from "../finance/service";

export async function listEmployees(userId: string) {
	return db.employee.findMany({
		where: { userId },
		orderBy: [{ status: "asc" }, { fullName: "asc" }],
	});
}

export async function createEmployee(userId: string, data: EmployeeInputData) {
	return db.employee.create({
		data: {
			userId,
			...data,
			startDate: data.startDate ? utcDay(data.startDate) : undefined,
		},
	});
}

export async function updateEmployee(
	userId: string,
	employeeId: string,
	data: Partial<EmployeeInputData>,
) {
	const existing = await db.employee.findFirst({
		where: { id: employeeId, userId },
	});
	if (!existing) fail(404, "Karyawan tidak ditemukan");
	return db.employee.update({
		where: { id: employeeId },
		data: {
			...data,
			startDate: data.startDate ? utcDay(data.startDate) : undefined,
		},
	});
}

export async function deleteEmployee(userId: string, employeeId: string) {
	const existing = await db.employee.findFirst({
		where: { id: employeeId, userId },
	});
	if (!existing) fail(404, "Karyawan tidak ditemukan");
	await db.employee.delete({ where: { id: employeeId } });
	return { success: true as const };
}

export async function createAttendanceImport(
	userId: string,
	data: AttendanceImportInputData,
) {
	return db.attendanceImport.create({
		data: {
			userId,
			fileName: data.fileName,
			fileUrl: data.fileUrl,
			periodStart: utcDay(data.periodStart),
			periodEnd: utcDay(data.periodEnd),
		},
	});
}

export async function addAttendanceRecord(
	userId: string,
	data: AttendanceRecordInputData,
) {
	const imp = await db.attendanceImport.findFirst({
		where: { id: data.importId, userId },
	});
	if (!imp) fail(404, "Import absensi tidak ditemukan");
	const employee = await db.employee.findFirst({
		where: { id: data.employeeId, userId },
	});
	if (!employee) fail(404, "Karyawan tidak ditemukan");
	return db.attendanceRecord.create({
		data: {
			importId: data.importId,
			employeeId: data.employeeId,
			date: utcDay(data.date),
			shift: data.shift,
			statusKehadiran: data.statusKehadiran,
			jamMasuk: data.jamMasuk,
			jamPulang: data.jamPulang,
			statusKetepatan: data.statusKetepatan,
			statusLembur: data.statusLembur,
			durasiLembur: data.durasiLembur,
			keterangan: data.keterangan,
			isMapped: true,
		},
	});
}

export async function listAttendance(userId: string, importId?: string) {
	return db.attendanceImport.findMany({
		where: { userId, ...(importId ? { id: importId } : {}) },
		orderBy: { periodStart: "desc" },
		include: {
			records: {
				orderBy: { date: "asc" },
				include: { employee: { select: { id: true, fullName: true } } },
			},
		},
	});
}

function sumItem(
	baseSalary: number,
	bonus: { onTime: number; target: number; project: number; overtime: number },
	deduct: { late: number; other: number },
) {
	const gross =
		baseSalary +
		bonus.onTime +
		bonus.target +
		bonus.project +
		bonus.overtime;
	return { gross, net: gross - deduct.late - deduct.other };
}

export async function listPayrollPeriods(userId: string) {
	return db.payrollPeriod.findMany({
		where: { userId },
		orderBy: { startDate: "desc" },
		include: { items: true },
	});
}

export async function createPayrollPeriod(
	userId: string,
	data: PayrollPeriodInputData,
) {
	const employees = await db.employee.findMany({
		where: { userId, status: "ACTIVE" },
	});
	if (employees.length === 0) {
		fail(400, "Belum ada karyawan aktif");
	}
	return db.$transaction(async (tx) => {
		const period = await tx.payrollPeriod.create({
			data: {
				userId,
				startDate: utcDay(data.startDate),
				endDate: utcDay(data.endDate),
			},
		});
		let totalGross = 0;
		let totalNet = 0;
		for (const emp of employees) {
			const { gross, net } = sumItem(emp.baseSalary, {
				onTime: 0,
				target: 0,
				project: 0,
				overtime: 0,
			}, { late: 0, other: 0 });
			totalGross += gross;
			totalNet += net;
			await tx.payrollItem.create({
				data: {
					periodId: period.id,
					employeeId: emp.id,
					baseSalary: emp.baseSalary,
					grossSalary: gross,
					netSalary: net,
				},
			});
		}
		await tx.payrollPeriod.update({
			where: { id: period.id },
			data: { totalGross, totalNet },
		});
		return period;
	});
}

export async function getPayrollPeriod(userId: string, periodId: string) {
	const period = await db.payrollPeriod.findFirst({
		where: { id: periodId, userId },
		include: {
			items: {
				include: { employee: { select: { id: true, fullName: true } } },
			},
			payments: true,
		},
	});
	if (!period) fail(404, "Periode penggajian tidak ditemukan");
	return period;
}

export async function updatePayrollItem(
	itemId: string,
	data: PayrollItemUpdateData,
) {
	const item = await db.payrollItem.findUnique({
		where: { id: itemId },
		include: { period: true },
	});
	if (!item) fail(404, "Item penggajian tidak ditemukan");
	if (item.period.status !== "DRAFT") {
		fail(400, "Periode yang sudah dikunci tidak dapat diubah");
	}
	const bonusOnTime = data.bonusOnTime ?? item.bonusOnTime;
	const bonusTarget = data.bonusTarget ?? item.bonusTarget;
	const bonusProject = data.bonusProject ?? item.bonusProject;
	const bonusOvertime = data.bonusOvertime ?? item.bonusOvertime;
	const deductLate = data.deductLate ?? item.deductLate;
	const deductOther = data.deductOther ?? item.deductOther;
	const { gross, net } = sumItem(
		item.baseSalary,
		{
			onTime: bonusOnTime,
			target: bonusTarget,
			project: bonusProject,
			overtime: bonusOvertime,
		},
		{ late: deductLate, other: deductOther },
	);
	const updated = await db.payrollItem.update({
		where: { id: itemId },
		data: {
			bonusOnTime,
			bonusTarget,
			bonusProject,
			bonusOvertime,
			deductLate,
			deductOther,
			grossSalary: gross,
			netSalary: net,
		},
	});
	await recalcPeriodTotals(item.periodId);
	return updated;
}

async function recalcPeriodTotals(periodId: string) {
	const items = await db.payrollItem.findMany({ where: { periodId } });
	const totalGross = items.reduce((s, i) => s + i.grossSalary, 0);
	const totalBonus = items.reduce(
		(s, i) =>
			s + i.bonusOnTime + i.bonusTarget + i.bonusProject + i.bonusOvertime,
		0,
	);
	const totalDeduct = items.reduce((s, i) => s + i.deductLate + i.deductOther, 0);
	const totalNet = items.reduce((s, i) => s + i.netSalary, 0);
	await db.payrollPeriod.update({
		where: { id: periodId },
		data: { totalGross, totalBonus, totalDeduct, totalNet },
	});
}

export async function submitPayrollPeriod(userId: string, periodId: string) {
	const period = await db.payrollPeriod.findFirst({
		where: { id: periodId, userId },
	});
	if (!period) fail(404, "Periode penggajian tidak ditemukan");
	if (period.status !== "DRAFT") fail(400, "Periode sudah diajukan");
	if (period.totalNet <= 0) fail(400, "Total gaji bersih masih nol");
	await db.payrollPeriod.update({
		where: { id: periodId },
		data: { status: "PENDING_PAYMENT" },
	});
	await db.auditLog.create({
		data: {
			userId,
			action: "UPDATE",
			entity: "payroll_period",
			entityId: periodId,
			newValues: { status: "PENDING_PAYMENT" },
		},
	});
	return { success: true as const };
}

export async function payPayrollPeriod(
	userId: string,
	periodId: string,
	method: "CASH" | "TRANSFER",
) {
	const period = await db.payrollPeriod.findFirst({
		where: { id: periodId, userId },
		include: { items: true },
	});
	if (!period) fail(404, "Periode penggajian tidak ditemukan");
	if (period.status === "PAID") fail(400, "Periode sudah dibayar");
	if (period.status !== "PENDING_PAYMENT") {
		fail(400, "Ajukan periode penggajian sebelum dibayar");
	}
	if (period.totalNet <= 0) fail(400, "Total gaji bersih masih nol");

	return db.$transaction(async (tx) => {
		const account = await ensureAccountTx(tx, userId, method);
		const { after } = await applyMovementTx(tx, userId, method, {
			type: "SALARY",
			description: `Penggajian ${period.startDate.toISOString().slice(0, 10)} - ${period.endDate.toISOString().slice(0, 10)}`,
			amountOut: period.totalNet,
			referenceId: period.id,
			referenceType: "payroll_period",
		});
		for (const item of period.items) {
			await tx.payrollPayment.create({
				data: {
					periodId: period.id,
					employeeId: item.employeeId,
					amount: item.netSalary,
					method,
				},
			});
			await tx.payrollItem.update({
				where: { id: item.id },
				data: { status: "paid" },
			});
		}
		await tx.expense.create({
			data: {
				userId,
				type: "GENERAL",
				date: utcDay(),
				description: "Penggajian karyawan",
				amount: period.totalNet,
				method,
			},
		});
		const paid = await tx.payrollPeriod.update({
			where: { id: period.id },
			data: {
				status: "PAID",
				paidAt: new Date(),
				paymentMethod: method,
			},
		});
		await writeAuditTx(tx, userId, {
			action: "CREATE",
			entity: "payroll_period",
			entityId: period.id,
			newValues: { totalNet: period.totalNet, method },
			reason: "Pembayaran gaji",
		});
		return { period: paid, balanceAfter: after, negative: after < 0 };
	});
}
