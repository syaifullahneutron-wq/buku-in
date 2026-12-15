import { z } from "zod";
import { imageDataUrl } from "../shared/image";

const idr = z.coerce.number().int().min(0, "Nominal tidak boleh negatif");

export const employeeSchema = z.object({
	fullName: z.string().min(1, "Nama wajib diisi").max(150),
	phone: z.string().max(30).optional(),
	address: z.string().max(500).optional(),
	position: z.string().max(100).optional(),
	startDate: z.coerce.date().optional(),
	shift: z.enum(["PAGI", "MALAM"]).optional(),
	baseSalary: idr.default(0),
	photoUrl: imageDataUrl.optional(),
	status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
});

export const attendanceImportSchema = z.object({
	fileName: z.string().min(1),
	fileUrl: z.string().min(1),
	periodStart: z.coerce.date(),
	periodEnd: z.coerce.date(),
});

export const attendanceRecordSchema = z.object({
	importId: z.string().min(1),
	employeeId: z.string().min(1),
	date: z.coerce.date(),
	shift: z.string().optional(),
	statusKehadiran: z.string().optional(),
	jamMasuk: z.string().optional(),
	jamPulang: z.string().optional(),
	statusKetepatan: z.string().optional(),
	statusLembur: z.string().optional(),
	durasiLembur: z.coerce.number().int().min(0).optional(),
	keterangan: z.string().optional(),
});

export const payrollPeriodSchema = z.object({
	startDate: z.coerce.date(),
	endDate: z.coerce.date(),
});

export const payrollItemUpdateSchema = z.object({
	bonusOnTime: idr.optional(),
	bonusTarget: idr.optional(),
	bonusProject: idr.optional(),
	bonusOvertime: idr.optional(),
	deductLate: idr.optional(),
	deductOther: idr.optional(),
	// PRD 3.E: optional note for the project bonus.
	projectNote: z.string().max(200).optional(),
	// PRD 3.A: an employee deactivated mid-period gets a manual final salary.
	baseSalary: idr.optional(),
	reason: z.string().max(500).optional(),
});

export const payrollPaySchema = z.object({
	method: z.enum(["CASH", "TRANSFER"]),
});

/** PRD 3.E: amounts the Owner sets once and applies to new periods. */
export const payrollRuleSchema = z.object({
	bonusOnTime: idr,
	bonusOnTimeMinDays: z.number().int().min(0),
	deductLate: idr,
	deductAbsent: idr,
	deductLeave: idr,
	deductSick: idr,
	deductHoliday: idr,
	targetPagi: idr,
	targetMalam: idr,
	// Nominal per hari saat karyawan hadir dan shiftnya mencapai target.
	bonusDailyTarget: idr,
});

/** PRD 3.I: cancelling a paid payroll needs a written reason. */
export const payrollCancelSchema = z.object({
	reason: z.string().min(1, "Alasan wajib diisi").max(500),
});

export type EmployeeInputData = z.infer<typeof employeeSchema>;
export type AttendanceImportInputData = z.infer<typeof attendanceImportSchema>;
export type AttendanceRecordInputData = z.infer<typeof attendanceRecordSchema>;
export type PayrollPeriodInputData = z.infer<typeof payrollPeriodSchema>;
export type PayrollRuleInputData = z.infer<typeof payrollRuleSchema>;
export type PayrollItemUpdateData = z.infer<typeof payrollItemUpdateSchema>;
export type PayrollPayData = z.infer<typeof payrollPaySchema>;
export type PayrollCancelData = z.infer<typeof payrollCancelSchema>;
