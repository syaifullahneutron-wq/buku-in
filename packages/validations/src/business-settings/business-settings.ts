import { z } from "zod";

export const businessProfileSchema = z.object({
	businessName: z.string().min(1, "Nama usaha wajib diisi").max(150),
	address: z.string().max(500).optional(),
	phone: z.string().max(30).optional(),
	logoUrl: z.string().optional(),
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
	password: z.string().min(8, "Password minimal 8 karakter").max(100),
	email: z.string().email().optional(),
});

export const auditLogQuerySchema = z.object({
	limit: z.coerce.number().int().min(1).max(200).default(50),
	entity: z.string().optional(),
});

export type BusinessProfileInputData = z.infer<typeof businessProfileSchema>;
export type AdminCreateData = z.infer<typeof adminCreateSchema>;
export type AuditLogQueryData = z.infer<typeof auditLogQuerySchema>;
