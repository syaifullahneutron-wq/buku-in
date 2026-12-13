import { z } from "zod";
import { $Enums } from "@repo/database/enums";

export const safeUserSchema = z.object({
	id: z.string(),
	name: z.string().nullable(),
	email: z.string().email().nullable(),
	emailVerified: z.boolean().nullable(),
	image: z.string().url().nullable(),
	hasOnboarded: z.boolean().nullable(),
	role: z.enum($Enums.Role),
	appRole: z.enum($Enums.AppRole),
	username: z.string().nullable().optional(),
	ownerId: z.string().nullable().optional(),
	createdAt: z.string().datetime(),
	updatedAt: z.string().datetime(),
	isBanned: z.boolean(),
});

export const safeSessionSchema = z.object({
	expiresAt: z.string().datetime(),
	user: safeUserSchema,
});

export type SafeUser = z.infer<typeof safeUserSchema>;

export type SafeSession = z.infer<typeof safeSessionSchema>;
