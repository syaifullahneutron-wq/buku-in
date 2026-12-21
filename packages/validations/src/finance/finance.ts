import { z } from "zod";
import { imageDataUrl } from "../shared/image";

const idrAmount = z.coerce
	.number()
	.int("Nominal harus bilangan bulat rupiah")
	.min(0, "Nominal tidak boleh negatif");

const dateInput = z.coerce.date();

const positiveIdrAmount = z.coerce
	.number()
	.int("Nominal harus bilangan bulat rupiah")
	.min(1, "Nominal harus lebih dari 0");

export const orderItemSchema = z.object({
	description: z.string().trim().min(1, "Keterangan wajib diisi").max(500),
	amount: positiveIdrAmount,
});

export const orderPaySchema = z.object({
	method: z.enum(["CASH", "TRANSFER"]),
});

export const lossSchema = z.object({
	date: dateInput,
	description: z.string().trim().min(1, "Keterangan wajib diisi").max(500),
	amount: positiveIdrAmount,
});

export const lossUpdateSchema = z.object({
	date: dateInput.optional(),
	description: z.string().trim().min(1, "Keterangan wajib diisi").max(500).optional(),
	amount: positiveIdrAmount.optional(),
});

export const incomeSchema = z.object({
	date: dateInput,
	categoryId: z.string().min(1).optional(),
	description: z.string().max(500).optional(),
	amount: idrAmount,
	method: z.enum(["CASH", "TRANSFER"]),
	attachmentUrl: imageDataUrl.optional(),
});

export const expenseSchema = z.object({
	date: dateInput,
	type: z.enum(["SHIFT_PAGI", "SHIFT_MALAM", "GENERAL"]),
	categoryId: z.string().min(1).optional(),
	description: z.string().max(500).optional(),
	amount: idrAmount,
	method: z.enum(["CASH", "TRANSFER"]),
	attachmentUrl: imageDataUrl.optional(),
});

export const shiftRecapSchema = z.object({
	date: dateInput,
	shift: z.enum(["PAGI", "MALAM"]),
	cashIncome: idrAmount,
	transferIncome: idrAmount,
	orders: z.array(orderItemSchema).max(50).optional(),
});

export const adjustmentSchema = z.object({
	accountType: z.enum(["CASH", "TRANSFER"]),
	// adjustment may be negative, so override min
	amount: z.coerce.number().int("Nominal harus bilangan bulat rupiah"),
	reason: z.string().min(3, "Alasan wajib diisi").max(500),
});

export const rentSettingSchema = z.object({
	amount: idrAmount,
	method: z.enum(["CASH", "TRANSFER"]),
	isActive: z.boolean().default(true),
	effectiveFrom: dateInput.optional(),
});

export const rentSyncSchema = z.object({
	targetDate: dateInput.optional(),
});

export const categorySchema = z.object({
	kind: z.enum(["income", "expense"]),
	name: z.string().min(1, "Nama kategori wajib diisi").max(100),
	sortOrder: z.coerce.number().int().min(0).default(0),
});

export const categoryUpdateSchema = z.object({
	kind: z.enum(["income", "expense"]),
	name: z.string().min(1, "Nama kategori wajib diisi").max(100).optional(),
	sortOrder: z.coerce.number().int().min(0).optional(),
	isActive: z.boolean().optional(),
});

export const movementQuerySchema = z.object({
	accountType: z.enum(["CASH", "TRANSFER"]).optional(),
	// PRD 2.J: date range and category are the MVP filters.
	from: dateInput.optional(),
	to: dateInput.optional(),
	categoryId: z.string().min(1).optional(),
	limit: z.coerce.number().int().min(1).max(100).default(50),
	offset: z.coerce.number().int().min(0).default(0),
});

export const reportQuerySchema = z.object({
	from: dateInput,
	to: dateInput,
});

// Editing/deleting a regular transaction requires a reason (audit trail) and the
// updatedAt the client last saw, so a stale form cannot overwrite newer data.
export const transactionUpdateSchema = z.object({
	date: dateInput.optional(),
	type: z.enum(["SHIFT_PAGI", "SHIFT_MALAM", "GENERAL"]).optional(),
	categoryId: z.string().min(1).nullish(),
	description: z.string().max(500).nullish(),
	amount: idrAmount.optional(),
	method: z.enum(["CASH", "TRANSFER"]).optional(),
	attachmentUrl: imageDataUrl.nullish(),
	reason: z.string().min(3, "Alasan wajib diisi").max(500),
	expectedUpdatedAt: z.string().min(1, "Muat ulang data terbaru"),
});

export const transactionDeleteSchema = z.object({
	reason: z.string().min(3, "Alasan wajib diisi").max(500),
	expectedUpdatedAt: z.string().min(1, "Muat ulang data terbaru"),
});

export type IncomeInputData = z.infer<typeof incomeSchema>;
export type ExpenseInputData = z.infer<typeof expenseSchema>;
export type ShiftRecapInputData = z.infer<typeof shiftRecapSchema>;
export type AdjustmentInputData = z.infer<typeof adjustmentSchema>;
export type RentSettingInputData = z.infer<typeof rentSettingSchema>;
export type CategoryInputData = z.infer<typeof categorySchema>;
export type CategoryUpdateData = z.infer<typeof categoryUpdateSchema>;
export type MovementQueryData = z.infer<typeof movementQuerySchema>;
export type ReportQueryData = z.infer<typeof reportQuerySchema>;
export type TransactionUpdateData = z.infer<typeof transactionUpdateSchema>;
export type TransactionDeleteData = z.infer<typeof transactionDeleteSchema>;
export type OrderItemData = z.infer<typeof orderItemSchema>;
export type OrderPayData = z.infer<typeof orderPaySchema>;
export type LossInputData = z.infer<typeof lossSchema>;
export type LossUpdateData = z.infer<typeof lossUpdateSchema>;
