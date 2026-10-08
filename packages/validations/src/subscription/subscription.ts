import { z } from "zod";

export const checkoutSchema = z.object({
	name: z.string().min(1).max(30).optional(),
	mobile: z
		.string()
		.min(8, "Mobile number is required")
		.max(20, "Mobile number is too long")
		.regex(/^[0-9+\-\s]+$/, "Enter a valid mobile number"),
	plan: z.enum(["STARTER"]),
	interval: z.enum(["monthly", "yearly"]),
});

export type CreateMayarCheckoutInput = z.infer<typeof checkoutSchema>;

export const subscriptionDetailsSchema = z.object({
	id: z.string(),
	productId: z.string(),
	status: z.string(),
	amount: z.number(),
	currency: z.string(),
	recurringInterval: z.string(),
	currentPeriodStart: z.date(),
	currentPeriodEnd: z.date(),
	cancelAtPeriodEnd: z.boolean(),
	canceledAt: z.date().nullable(),
	organizationId: z.string().nullable(),
});

export const subscriptionDetailsResultSchema = z.object({
	hasSubscription: z.boolean(),
	subscription: subscriptionDetailsSchema.optional(),
	error: z.string().optional(),
	errorType: z.enum(["CANCELED", "EXPIRED", "GENERAL"]).optional(),
});

export type SubscriptionDetails = z.infer<typeof subscriptionDetailsSchema>;
export type SubscriptionDetailsResult = z.infer<
	typeof subscriptionDetailsResultSchema
>;
