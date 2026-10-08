import { z } from "zod";

const mayarWebhookEventSchema = z.enum([
	"payment.received",
	"payment.reminder",
	"membership.newMemberRegistered",
	"membership.memberUnsubscribed",
	"membership.memberExpired",
	"membership.changeTierMemberRegistered",
]);

export const mayarWebhookDataSchema = z
	.object({
		id: z.string().optional(),
		status: z.union([z.boolean(), z.string()]).optional(),
		createdAt: z.string().optional(),
		updatedAt: z.string().optional(),
		merchantId: z.string().optional(),
		merchantEmail: z.string().optional(),
		merchantName: z.string().optional(),
		customerName: z.string().optional(),
		customerEmail: z.string().optional(),
		customerMobile: z.string().optional(),
		amount: z.number().optional(),
		productId: z.string().optional(),
		productName: z.string().optional(),
		productType: z.string().optional(),
		membershipTierId: z.string().optional(),
		memberId: z.string().optional(),
		customerId: z.string().optional(),
	})
	.passthrough();

export const mayarWebhookSchema = z
	.object({
		event: z.union([mayarWebhookEventSchema, z.string()]).optional(),
		"event.received": z
			.union([mayarWebhookEventSchema, z.string()])
			.optional(),
		data: mayarWebhookDataSchema,
	})
	.refine(
		(payload) =>
			Boolean(payload.event ?? payload["event.received"]) ||
			Boolean(payload.data),
		{ message: "Webhook payload must include event or data" },
	);

export type MayarWebhookSchema = z.infer<typeof mayarWebhookSchema>;
