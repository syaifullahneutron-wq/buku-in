import { z } from "zod";

export const userStatisticsInputSchema = z
	.object({
		from: z.coerce.date(),
		to: z.coerce.date(),
	})
	.refine(
		(data) => {
			const maxRangeDays = 365;
			const diffTime = Math.abs(data.to.getTime() - data.from.getTime());
			const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
			return diffDays <= maxRangeDays;
		},
		{
			message: "Date range cannot exceed 365 days",
			path: ["to"],
		}
	)
	.refine((data) => data.to >= data.from, {
		message: "End date must be after start date",
		path: ["to"],
	})
	.refine((data) => data.from <= new Date(), {
		message: "Start date cannot be in the future",
		path: ["from"],
	});

export const banSchema = z.object({
	reason: z
		.string({ error: "Reason is required." })
		.min(1, "Reason is required"),
});

export const unbanSchema = z.object({
	reason: z.string().optional(),
});

export const usersListInputSchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce
		.number()
		.int()
		.min(1)
		.max(50)
		.refine((val) => [10, 20, 30, 40, 50].includes(val), {
			message: "Limit must be one of: 10, 20, 30, 40, 50",
		})
		.default(10),
});

export const userSearchInputSchema = z.object({
	email: z
		.string()
		.email("Invalid email format")
		.min(1, "Email is required")
		.max(100, "Email too long")
		.transform((val) => val.trim().toLowerCase()),
});

export const userIdInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
});

export const banUserInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
	reason: z.string().min(1, "Reason is required"),
});

export const unbanUserInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
	reason: z.string().optional(),
});

export const deleteUserInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
});

export const makeAdminInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
});

export const removeAdminInputSchema = z.object({
	userId: z.string().min(1, "User ID is required"),
});

export const adminActionInputSchema = z.object({
	email: z.email({ error: "Invalid email address" }),
});

export type UnbanSchema = z.infer<typeof unbanSchema>;
export type UserStatisticsInputData = z.infer<typeof userStatisticsInputSchema>;
export type BanSchema = z.infer<typeof banSchema>;
export type UsersListInputData = z.infer<typeof usersListInputSchema>;
export type UserSearchInputData = z.infer<typeof userSearchInputSchema>;
export type UserIdInputData = z.infer<typeof userIdInputSchema>;
export type BanUserInputData = z.infer<typeof banUserInputSchema>;
export type UnbanUserInputData = z.infer<typeof unbanUserInputSchema>;
export type DeleteUserInputData = z.infer<typeof deleteUserInputSchema>;
export type MakeAdminInputData = z.infer<typeof makeAdminInputSchema>;
export type RemoveAdminInputData = z.infer<typeof removeAdminInputSchema>;
export type AdminActionInputData = z.infer<typeof adminActionInputSchema>;
