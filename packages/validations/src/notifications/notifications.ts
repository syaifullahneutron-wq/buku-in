import { z } from "zod";

export const notificationQuerySchema = z.object({
	unreadOnly: z
		.enum(["true", "false"])
		.optional()
		.transform((v) => v === "true"),
	limit: z.coerce.number().int().min(1).max(100).default(30),
});

export const notificationPreferenceSchema = z.object({
	negativeBalance: z.boolean(),
	shiftReminder: z.boolean(),
	transactionCorrection: z.boolean(),
	rentSuccess: z.boolean(),
	rentFailed: z.boolean(),
	emailEnabled: z.boolean(),
});

export const markReadSchema = z.object({
	ids: z.array(z.string().min(1)).optional(),
});

export type NotificationQueryData = z.infer<typeof notificationQuerySchema>;
export type NotificationPreferenceData = z.infer<
	typeof notificationPreferenceSchema
>;
