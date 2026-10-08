import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import {
	cancelMembershipMember,
	createCustomerPortalMagicLink,
	createMembershipInvoice,
	registerMembershipMember,
} from "@repo/payments/mayar";
import type { MayarWebhookPayload } from "@repo/payments/types";
import {
	getIntervalFromLookupKey,
	getLookupKey,
	getMayarProductId,
	getMembershipMonthlyPeriod,
	getSubscriptionPlanFromLookupKey,
	getSubscriptionPlanFromProductId,
	getSubscriptionPlanFromTierId,
	SubscriptionPlanInterval,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import { mayarWebhookSchema } from "@repo/validations/subscription/mayar-webhook";
import { env } from "@repo/env";
import { fail } from "../../../../lib/http";
import type { CreateCheckoutArgs, IPaymentService } from "../types";
import {
	markUserOnboardedFromPayment,
	upsertMayarSubscription,
} from "./mayar.repository";

type MayarWebhookEventType =
	| "payment.received"
	| "payment.reminder"
	| "membership.newMemberRegistered"
	| "membership.memberUnsubscribed"
	| "membership.memberExpired"
	| "membership.changeTierMemberRegistered";

function addMonths(date: Date, months: number) {
	const next = new Date(date);
	next.setMonth(next.getMonth() + months);
	return next;
}

function safeParseDate(value: string | Date | null | undefined): Date | null {
	if (!value) return null;
	if (value instanceof Date) return value;
	const parsed = new Date(value);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getEventType(payload: MayarWebhookPayload): string {
	return String(payload.event ?? payload["event.received"] ?? "");
}

function isAuthorized(headers: Headers) {
	const headerSecret =
		headers.get("x-mayar-webhook-secret") ||
		headers.get("authorization")?.replace(/^Bearer\s+/i, "");

	return headerSecret === env.MAYAR_WEBHOOK_SECRET;
}

async function handleMayarWebhookPayload(payload: MayarWebhookPayload) {
	const type = getEventType(payload) as MayarWebhookEventType | string;

	const data = payload.data ?? {};
	const customerEmail = data.customerEmail?.toLowerCase();

	if (!customerEmail && !data.memberId && !data.customerId) {
		throw new Error("Unable to resolve customer from Mayar webhook");
	}

	const [user, existingByMember] = await Promise.all([
		customerEmail
			? db.user.findUnique({ where: { email: customerEmail } })
			: Promise.resolve(null),
		data.memberId
			? db.subscription.findUnique({
					where: { memberId: data.memberId },
				})
			: Promise.resolve(null),
	]);

	const existingByCustomer =
		!existingByMember && data.customerId
			? await db.subscription.findFirst({
					where: { customerId: data.customerId },
					orderBy: { createdAt: "desc" },
				})
			: null;

	const existingByUser =
		!existingByMember && !existingByCustomer && user
			? await db.subscription.findFirst({
					where: { userId: user.id },
					orderBy: { createdAt: "desc" },
				})
			: null;

	const existing =
		existingByMember ?? existingByCustomer ?? existingByUser ?? null;

	const productId = data.productId ?? existing?.productId;
	const membershipTierId =
		data.membershipTierId ?? existing?.membershipTierId;

	if (!productId) {
		throw new Error("Product ID missing from Mayar webhook");
	}

	const lookupKey =
		membershipTierId ??
		existing?.lookupKey ??
		existing?.membershipTierId ??
		productId;

	const plan =
		getSubscriptionPlanFromLookupKey(lookupKey) ??
		(membershipTierId
			? getSubscriptionPlanFromTierId(membershipTierId)
			: null) ??
		getSubscriptionPlanFromProductId(productId);

	const interval =
		getIntervalFromLookupKey(lookupKey) ??
		(membershipTierId
			? getIntervalFromLookupKey(membershipTierId)
			: null) ??
		SubscriptionPlanInterval.MONTHLY;

	const amount =
		typeof data.amount === "number"
			? data.amount
			: (existing?.amount ??
				(plan
					? interval === SubscriptionPlanInterval.YEARLY
						? plan.price.yearly
						: plan.price.monthly
					: 0));

	const now = new Date();
	const periodMonths =
		interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;
	const periodEnd = addMonths(now, periodMonths);

	let status: $Enums.SubscriptionStatus =
		existing?.status ?? $Enums.SubscriptionStatus.incomplete;

	switch (type) {
		case "payment.received":
		case "membership.newMemberRegistered":
		case "membership.changeTierMemberRegistered":
			status = $Enums.SubscriptionStatus.active;
			break;
		case "membership.memberUnsubscribed":
			status = $Enums.SubscriptionStatus.canceled;
			break;
		case "membership.memberExpired":
			status = $Enums.SubscriptionStatus.expired;
			break;
		default:
			break;
	}

	const subscriptionId =
		existing?.id ??
		data.memberId ??
		data.id ??
		`mayar_${data.customerId ?? customerEmail ?? Date.now()}`;

	const memberId =
		data.memberId ?? existing?.memberId ?? subscriptionId;
	const customerId =
		data.customerId ?? existing?.customerId ?? memberId;
	const tierId = membershipTierId ?? existing?.membershipTierId ?? productId;
	const userId = user?.id ?? existing?.userId ?? null;

	await upsertMayarSubscription({
		id: subscriptionId,
		userId,
		amount,
		interval,
		status,
		productId,
		memberId,
		membershipTierId: tierId,
		customerId,
		lookupKey: tierId,
		currentPeriodStart: existing?.currentPeriodStart ?? now,
		currentPeriodEnd:
			status === $Enums.SubscriptionStatus.expired
				? now
				: (existing?.currentPeriodEnd &&
						status === $Enums.SubscriptionStatus.canceled
						? existing.currentPeriodEnd
						: periodEnd),
		cancelAtPeriodEnd:
			status === $Enums.SubscriptionStatus.canceled
				? true
				: (existing?.cancelAtPeriodEnd ?? false),
		canceledAt:
			status === $Enums.SubscriptionStatus.canceled
				? (safeParseDate(data.updatedAt) ?? now)
				: null,
		startedAt: existing?.startedAt ?? now,
		endsAt:
			status === $Enums.SubscriptionStatus.expired ||
			status === $Enums.SubscriptionStatus.canceled
				? (safeParseDate(data.updatedAt) ?? now)
				: null,
		endedAt:
			status === $Enums.SubscriptionStatus.expired
				? (safeParseDate(data.updatedAt) ?? now)
				: null,
		rawPayload: JSON.stringify(payload),
		createdAt: existing?.createdAt ?? safeParseDate(data.createdAt) ?? now,
		modifiedAt: safeParseDate(data.updatedAt) ?? now,
	});

	if (
		userId &&
		(type === "payment.received" ||
			type === "membership.newMemberRegistered")
	) {
		await markUserOnboardedFromPayment(userId);
	}
}

export const mayarPaymentService: IPaymentService = {
	async createCheckout(input: CreateCheckoutArgs) {
		const session = input.session;
		const planName = input.plan as SubscriptionPlanName;
		const interval = input.interval as SubscriptionPlanInterval;

		const productId = getMayarProductId(planName);
		const membershipTierId = getLookupKey(planName, interval, "mayar");

		if (!productId || !membershipTierId) {
			fail(400, "Invalid subscription plan");
		}

		const plan = getSubscriptionPlanFromTierId(membershipTierId);
		const amount =
			interval === SubscriptionPlanInterval.YEARLY
				? (plan?.price.yearly ?? 0)
				: (plan?.price.monthly ?? 0);

		const name = (input.name?.trim() || session.user.name || "").trim();
		const email = session.user.email?.trim();
		const mobile = input.mobile.trim();

		if (!name || !email) {
			fail(400, "Name and email are required for checkout");
		}

		if (!input.skipUserUpdate) {
			await db.user.update({
				where: { id: session.user.id },
				data: {
					...(input.name ? { name } : {}),
					mobile,
				},
			});
		}

		try {
			const member = await registerMembershipMember({
				productId,
				membershipTierId,
				customerInfo: { name, email, mobile },
				membershipMonthlyPeriod: getMembershipMonthlyPeriod(interval),
			});

			const invoice = await createMembershipInvoice(
				member.memberId,
				productId,
			);

			const now = new Date();
			const periodMonths =
				interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;

			await upsertMayarSubscription({
				id: member.id,
				userId: session.user.id,
				amount: invoice.amount ?? amount,
				interval,
				status: $Enums.SubscriptionStatus.incomplete,
				productId,
				memberId: member.memberId,
				membershipTierId,
				customerId: member.customerId,
				lookupKey: membershipTierId,
				currentPeriodStart: now,
				currentPeriodEnd: addMonths(now, periodMonths),
				startedAt: now,
				createdAt: now,
				modifiedAt: now,
			});

			return {
				success: true as const,
				checkoutUrl: invoice.membershipBillUrl,
			};
		} catch (error) {
			if (error instanceof Error) {
				throw error;
			}
			fail(500, "Failed to create checkout");
		}
	},

	async openCustomerPortal({ email }) {
		try {
			const result = await createCustomerPortalMagicLink(email);
			return {
				success: true as const,
				message:
					typeof result.url === "string"
						? result.url
						: "Magic link sent to your email",
			};
		} catch {
			fail(500, "Failed to open subscription management");
		}
	},

	async cancelSubscription({ userId }) {
		const subscription = await db.subscription.findFirst({
			where: {
				userId,
				provider: $Enums.PaymentProvider.mayar,
				status: {
					in: [
						$Enums.SubscriptionStatus.active,
						$Enums.SubscriptionStatus.trialing,
						$Enums.SubscriptionStatus.incomplete,
					],
				},
			},
			orderBy: { createdAt: "desc" },
		});

		if (!subscription?.memberId) {
			fail(404, "No active subscription found");
		}

		try {
			await cancelMembershipMember(
				subscription.memberId,
				subscription.productId,
			);

			await db.subscription.update({
				where: { id: subscription.id },
				data: {
					status: $Enums.SubscriptionStatus.canceled,
					cancelAtPeriodEnd: true,
					canceledAt: new Date(),
					modifiedAt: new Date(),
				},
			});

			return { success: true as const };
		} catch {
			fail(500, "Failed to cancel subscription");
		}
	},

	async handleWebhook(payload, headers) {
		if (!isAuthorized(headers)) {
			fail(401, "Unauthorized");
		}

		const parsed = mayarWebhookSchema.safeParse(payload);
		if (!parsed.success) {
			fail(400, "Invalid webhook payload");
		}

		await handleMayarWebhookPayload(parsed.data);
	},
};
