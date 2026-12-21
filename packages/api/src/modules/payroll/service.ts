import { db } from "@repo/database";
import type {
	AttendanceImportInputData,
	AttendanceRecordInputData,
	EmployeeInputData,
	PayrollCancelData,
	PayrollItemUpdateData,
	PayrollPeriodInputData,
	PayrollRuleInputData,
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

/** The attendance file writes shifts as free text ("Pagi", "Shift Malam"). */
function shiftOf(
	value: string | null | undefined,
	fallback: string | null | undefined,
): "PAGI" | "MALAM" | null {
	const text = value?.toLowerCase() ?? "";
	if (text.includes("pagi")) return "PAGI";
	if (text.includes("malam")) return "MALAM";
	return fallback === "PAGI" || fallback === "MALAM" ? fallback : null;
}

const EMPTY_RULE = {
	bonusOnTime: 0,
	bonusOnTimeMinDays: 0,
	deductLate: 0,
	deductAbsent: 0,
	deductLeave: 0,
	deductSick: 0,
	deductHoliday: 0,
	targetPagi: 0,
	targetMalam: 0,
	bonusDailyTarget: 0,
};

export async function getPayrollRule(userId: string) {
	const rule = await db.payrollRule.findUnique({ where: { userId } });
	return rule ?? { userId, ...EMPTY_RULE };
}

export async function savePayrollRule(
	userId: string,
	data: PayrollRuleInputData,
) {
	return db.$transaction(async (tx) => {
		const before = await tx.payrollRule.findUnique({ where: { userId } });
		const after = await tx.payrollRule.upsert({
			where: { userId },
			create: { userId, ...data },
			update: data,
		});
		await writeAuditTx(tx, userId, {
			action: before ? "UPDATE" : "CREATE",
			entity: "payroll_rule",
			entityId: userId,
			oldValues: before ?? undefined,
			newValues: after,
		});
		return after;
	});
}

export async function createEmployee(userId: string, data: EmployeeInputData) {
	return db.$transaction(async (tx) => {
		const employee = await tx.employee.create({
			data: {
				userId,
				...data,
				startDate: data.startDate ? utcDay(data.startDate) : undefined,
			},
		});
		await writeAuditTx(tx, userId, {
			action: "CREATE",
			entity: "employee",
			entityId: employee.id,
			newValues: employee,
		});
		return employee;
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
	return db.$transaction(async (tx) => {
		const updated = await tx.employee.update({
			where: { id: employeeId },
			data: {
				...data,
				startDate: data.startDate ? utcDay(data.startDate) : undefined,
			},
		});
		await writeAuditTx(tx, userId, {
			action: "UPDATE",
			entity: "employee",
			entityId: employeeId,
			oldValues: existing,
			newValues: updated,
		});
		return updated;
	});
}

export async function deleteEmployee(userId: string, employeeId: string) {
	const existing = await db.employee.findFirst({
		where: { id: employeeId, userId },
	});
	if (!existing) fail(404, "Karyawan tidak ditemukan");
	await db.$transaction(async (tx) => {
		// PRD 3.A: payroll history needs the employee, so deactivate, never delete.
		await tx.employee.update({
			where: { id: employeeId },
			data: { status: "INACTIVE" },
		});
		await writeAuditTx(tx, userId, {
			action: "UPDATE",
			entity: "employee",
			entityId: employeeId,
			oldValues: { status: existing.status },
			newValues: { status: "INACTIVE" },
		});
	});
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
	const imports = await db.attendanceImport.findMany({
		where: { userId, ...(importId ? { id: importId } : {}) },
		orderBy: { periodStart: "desc" },
		include: {
			records: {
				orderBy: { date: "asc" },
				include: { employee: { select: { id: true, fullName: true } } },
			},
		},
	});
	// PRD 3.D: the archive shows who uploaded each file.
	const uploaderIds = [
		...new Set(imports.map((item) => item.uploadedById).filter(Boolean)),
	] as string[];
	const uploaders = uploaderIds.length
		? await db.user.findMany({
				where: { id: { in: uploaderIds } },
				select: { id: true, name: true },
			})
		: [];
	const nameById = new Map(uploaders.map((user) => [user.id, user.name]));
	return imports.map((item) => ({
		...item,
		// The bytes are served by the download route, not by the list.
		fileData: undefined,
		uploaderName: item.uploadedById
			? (nameById.get(item.uploadedById) ?? null)
			: null,
	}));
}

/** PRD 3.D: lets the Owner download the original file of an archive entry. */
export async function getAttendanceFile(userId: string, importId: string) {
	const item = await db.attendanceImport.findFirst({
		where: { id: importId, userId },
	});
	if (!item) fail(404, "Arsip absensi tidak ditemukan");
	return item;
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

/**
 * Shift revenue used for targets: recap omzet plus customer orders worked by
 * that shift — paid or still pending, since the work was already done. Hangus
 * (CANCELLED) orders are excluded.
 */
async function shiftRevenueByDay(
	userId: string,
	range: { gte: Date; lte: Date },
) {
	const [recaps, orders] = await Promise.all([
		db.shiftRecap.findMany({
			where: { userId, date: range },
			select: { date: true, shift: true, totalIncome: true },
		}),
		db.order.findMany({
			where: { userId, date: range, status: { in: ["PENDING", "PAID"] } },
			select: { date: true, shift: true, amount: true },
		}),
	]);
	const byDay = new Map<string, { PAGI: number; MALAM: number }>();
	const add = (date: Date, shift: "PAGI" | "MALAM", amount: number) => {
		const key = date.toISOString().slice(0, 10);
		const day = byDay.get(key) ?? { PAGI: 0, MALAM: 0 };
		day[shift] += amount;
		byDay.set(key, day);
	};
	for (const recap of recaps) add(recap.date, recap.shift, recap.totalIncome);
	for (const order of orders) add(order.date, order.shift, order.amount);
	return byDay;
}

export async function listPayrollPeriods(userId: string) {
	const [periods, rule] = await Promise.all([
		db.payrollPeriod.findMany({
			where: { userId },
			// Same-day periods are common; createdAt keeps the newest one first.
			orderBy: [{ startDate: "desc" }, { createdAt: "desc" }],
			include: { items: true },
		}),
		getPayrollRule(userId),
	]);
	if (periods.length === 0) return [];

	// PRD 3.E: compare each period's shift revenue with the Owner's target.
	const byDay = await shiftRevenueByDay(userId, {
		gte: periods[periods.length - 1]!.startDate,
		lte: periods[0]!.endDate,
	});

	return periods.map((period) => {
		const actual = { PAGI: 0, MALAM: 0 };
		const end = period.endDate.getTime();
		for (let day = period.startDate.getTime(); day <= end; day += 86_400_000) {
			const sum = byDay.get(new Date(day).toISOString().slice(0, 10));
			if (!sum) continue;
			actual.PAGI += sum.PAGI;
			actual.MALAM += sum.MALAM;
		}
		return {
			...period,
			targets: {
				PAGI: { target: rule.targetPagi, actual: actual.PAGI },
				MALAM: { target: rule.targetMalam, actual: actual.MALAM },
			},
		};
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
	const range = {
		gte: utcDay(data.startDate),
		lte: utcDay(data.endDate),
	};
	const [rule, records, byDay] = await Promise.all([
		getPayrollRule(userId),
		db.attendanceRecord.findMany({
			where: { employeeId: { in: employees.map((e) => e.id) }, date: range },
			select: {
				employeeId: true,
				date: true,
				shift: true,
				statusKehadiran: true,
				statusKetepatan: true,
			},
		}),
		// PRD 3.E: the daily-target bonus needs the per-day shift revenue.
		shiftRevenueByDay(userId, range),
	]);
	const empById = new Map(employees.map((e) => [e.id, e]));
	const stats = new Map<
		string,
		{
			onTime: number;
			late: number;
			absent: number;
			leave: number;
			sick: number;
			holiday: number;
			// Distinct days that earned the daily-target bonus.
			targetDays: Set<string>;
		}
	>();
	for (const record of records) {
		if (!record.employeeId) continue;
		const row = stats.get(record.employeeId) ?? {
			onTime: 0,
			late: 0,
			absent: 0,
			leave: 0,
			sick: 0,
			holiday: 0,
			targetDays: new Set<string>(),
		};
		const ketepatan = record.statusKetepatan?.toLowerCase() ?? "";
		if (ketepatan.startsWith("tepat")) row.onTime += 1;
		else if (ketepatan.includes("terlambat")) row.late += 1;
		// PRD 3.E/F: izin, sakit, and Libur Toko follow the Owner's own rates.
		const kehadiran = record.statusKehadiran?.toLowerCase() ?? "";
		if (kehadiran.includes("alpa")) row.absent += 1;
		else if (kehadiran.includes("izin")) row.leave += 1;
		else if (kehadiran.includes("sakit")) row.sick += 1;
		else if (kehadiran.includes("libur")) row.holiday += 1;
		else {
			// Present that day: count it when the period's shift target was hit.
			const shift = shiftOf(record.shift, empById.get(record.employeeId)?.shift);
			const day = record.date.toISOString().slice(0, 10);
			const target = shift === "PAGI" ? rule.targetPagi : rule.targetMalam;
			if (shift && target > 0 && (byDay.get(day)?.[shift] ?? 0) >= target) {
				row.targetDays.add(day);
			}
		}
		stats.set(record.employeeId, row);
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
		let totalBonus = 0;
		let totalDeduct = 0;
		let totalNet = 0;
		for (const emp of employees) {
			const row = stats.get(emp.id);
			const eligible =
				(row?.onTime ?? 0) >= rule.bonusOnTimeMinDays && (row?.onTime ?? 0) > 0;
			const bonusOnTime = eligible ? (row?.onTime ?? 0) * rule.bonusOnTime : 0;
			const bonusTarget = (row?.targetDays.size ?? 0) * rule.bonusDailyTarget;
			const deductLate = (row?.late ?? 0) * rule.deductLate;
			const deductOther =
				(row?.absent ?? 0) * rule.deductAbsent +
				(row?.leave ?? 0) * rule.deductLeave +
				(row?.sick ?? 0) * rule.deductSick +
				(row?.holiday ?? 0) * rule.deductHoliday;
			const { gross, net } = sumItem(
				emp.baseSalary,
				{ onTime: bonusOnTime, target: bonusTarget, project: 0, overtime: 0 },
				{ late: deductLate, other: deductOther },
			);
			totalGross += gross;
			totalBonus += bonusOnTime + bonusTarget;
			totalDeduct += deductLate + deductOther;
			totalNet += net;
			await tx.payrollItem.create({
				data: {
					periodId: period.id,
					employeeId: emp.id,
					// PRD 3.C: no attendance row is flagged, never silently treated as Alpa.
					attendanceMissing: !row,
					baseSalary: emp.baseSalary,
					bonusOnTime,
					bonusTarget,
					deductLate,
					deductOther,
					grossSalary: gross,
					netSalary: net,
				},
			});
		}
		const updated = await tx.payrollPeriod.update({
			where: { id: period.id },
			data: { totalGross, totalBonus, totalDeduct, totalNet },
			include: { items: true },
		});
		return updated;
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
	userId: string,
	itemId: string,
	data: PayrollItemUpdateData,
) {
	const item = await db.payrollItem.findFirst({
		where: { id: itemId, period: { userId } },
		include: { period: true },
	});
	if (!item) fail(404, "Item penggajian tidak ditemukan");
	if (item.period.status !== "DRAFT") {
		fail(400, "Periode yang sudah dikunci tidak dapat diubah");
	}
	// PRD 3.A: a manual final salary (employee deactivated mid-period) must be
	// explained, otherwise it is indistinguishable from a typo.
	if (data.baseSalary !== undefined && !data.reason?.trim()) {
		fail(400, "Alasan wajib diisi saat mengubah gaji pokok");
	}
	const bonusOnTime = data.bonusOnTime ?? item.bonusOnTime;
	const bonusTarget = data.bonusTarget ?? item.bonusTarget;
	const bonusProject = data.bonusProject ?? item.bonusProject;
	const bonusOvertime = data.bonusOvertime ?? item.bonusOvertime;
	const deductLate = data.deductLate ?? item.deductLate;
	const deductOther = data.deductOther ?? item.deductOther;
	const projectNote = data.projectNote ?? item.projectNote;
	const baseSalary = data.baseSalary ?? item.baseSalary;
	const { gross, net } = sumItem(
		baseSalary,
		{
			onTime: bonusOnTime,
			target: bonusTarget,
			project: bonusProject,
			overtime: bonusOvertime,
		},
		{ late: deductLate, other: deductOther },
	);
	const updated = await db.$transaction(async (tx) => {
		const row = await tx.payrollItem.update({
			where: { id: itemId },
			data: {
				baseSalary,
				bonusOnTime,
				bonusTarget,
				bonusProject,
				projectNote,
				bonusOvertime,
				deductLate,
				deductOther,
				grossSalary: gross,
				netSalary: net,
			},
		});
		if (data.baseSalary !== undefined) {
			await writeAuditTx(tx, userId, {
				action: "UPDATE",
				entity: "payroll_item",
				entityId: itemId,
				oldValues: { baseSalary: item.baseSalary, netSalary: item.netSalary },
				newValues: { baseSalary, netSalary: net },
				reason: data.reason,
			});
		}
		return row;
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
		// Claim the period first: a concurrent double-click loses here, so the
		// salary can never be paid twice.
		const claimed = await tx.payrollPeriod.updateMany({
			where: { id: period.id, status: "PENDING_PAYMENT" },
			data: { status: "PAID" },
		});
		if (claimed.count !== 1) fail(400, "Periode sudah dibayar");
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
				referenceId: period.id,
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

/** PRD 3.H: a pending period can go back to Draft with a written reason. */
export async function revertPayrollPeriod(
	userId: string,
	periodId: string,
	reason: string,
) {
	const period = await db.payrollPeriod.findFirst({
		where: { id: periodId, userId },
	});
	if (!period) fail(404, "Periode penggajian tidak ditemukan");
	if (period.status !== "PENDING_PAYMENT") {
		fail(400, "Hanya periode menunggu pembayaran yang dapat dikembalikan");
	}
	return db.$transaction(async (tx) => {
		const updated = await tx.payrollPeriod.update({
			where: { id: period.id },
			data: { status: "DRAFT" },
		});
		await writeAuditTx(tx, userId, {
			action: "UPDATE",
			entity: "payroll_period",
			entityId: period.id,
			oldValues: { status: "PENDING_PAYMENT" },
			newValues: { status: "DRAFT" },
			reason,
		});
		return updated;
	});
}

/** PRD 3.I: cancel a paid period with a reversal transaction, back to Draft. */
export async function cancelPayrollPayment(
	userId: string,
	periodId: string,
	data: PayrollCancelData,
) {
	const period = await db.payrollPeriod.findFirst({
		where: { id: periodId, userId },
		include: { items: true },
	});
	if (!period) fail(404, "Periode penggajian tidak ditemukan");
	if (period.status !== "PAID") {
		fail(400, "Hanya periode yang sudah dibayar yang dapat dibatalkan");
	}
	const method = period.paymentMethod ?? "CASH";

	return db.$transaction(async (tx) => {
		const { after } = await applyMovementTx(tx, userId, method, {
			type: "ADJUSTMENT",
			description: `Pembatalan penggajian ${period.startDate.toISOString().slice(0, 10)} - ${period.endDate.toISOString().slice(0, 10)}`,
			amountIn: period.totalNet,
			referenceId: period.id,
			referenceType: "payroll_period",
		});
		await tx.payrollPayment.updateMany({
			where: { periodId: period.id },
			data: { reversalReason: data.reason },
		});
		for (const item of period.items) {
			await tx.payrollItem.update({
				where: { id: item.id },
				data: { status: "draft" },
			});
		}
		// The salary expense leaves reports together with the payment.
		await tx.expense.updateMany({
			where: { userId, referenceId: period.id, deletedAt: null },
			data: { deletedAt: new Date() },
		});
		const updated = await tx.payrollPeriod.update({
			where: { id: period.id },
			data: { status: "DRAFT", paidAt: null, paymentMethod: null },
		});
		await writeAuditTx(tx, userId, {
			action: "UPDATE",
			entity: "payroll_period",
			entityId: period.id,
			oldValues: { status: "PAID", totalNet: period.totalNet, method },
			newValues: { status: "DRAFT" },
			reason: data.reason,
		});
		return { period: updated, balanceAfter: after };
	});
}
