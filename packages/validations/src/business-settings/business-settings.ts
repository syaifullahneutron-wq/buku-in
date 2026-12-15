import { z } from "zod";
import { imageDataUrl } from "../shared/image";

export const businessProfileSchema = z.object({
	businessName: z.string().min(1, "Nama usaha wajib diisi").max(150),
	address: z.string().max(500).optional(),
	phone: z.string().max(30).optional(),
	logoUrl: imageDataUrl.optional(),
	// PRD 5.6: offset from UTC in minutes, e.g. 420 for WIB (UTC+7).
	utcOffsetMinutes: z.coerce
		.number()
		.int()
		.min(-720)
		.max(840)
		.optional(),
	// PRD 4.E: local hour (0-23) when the shift reminder is sent.
	shiftReminderHour: z.coerce.number().int().min(0).max(23).optional(),
});

export const adminCreateSchema = z.object({
	name: z.string().min(1, "Nama wajib diisi").max(100),
	username: z
		.string()
		.min(3, "Username minimal 3 karakter")
		.max(30)
		.regex(
			/^[a-zA-Z0-9._-]+$/,
			"Hanya huruf, angka, titik, garis bawah, dan strip",
		),
	email: z.string().email("Email wajib diisi"),
});

export const auditLogQuerySchema = z.object({
	limit: z.coerce.number().int().min(1).max(200).default(50),
	entity: z.string().optional(),
});

export type BusinessProfileInputData = z.infer<typeof businessProfileSchema>;
export type AdminCreateData = z.infer<typeof adminCreateSchema>;
export type AuditLogQueryData = z.infer<typeof auditLogQuerySchema>;
