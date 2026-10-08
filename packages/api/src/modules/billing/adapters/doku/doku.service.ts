import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import { env, isDokuProduction } from "@repo/env";
import {
	cancelDokuFlexiBillSubscription,
	createDokuFlexiBillSubscription,
	parseDokuWebhookPayload,
	verifyDokuWebhookSignature,
} from "@repo/payments/doku";
import {
	getIntervalFromLookupKey,
	getLookupKey,
	getSubscriptionPlanFromLookupKey,
	SubscriptionPlanInterval,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import { fail } from "../../../../lib/http";
import type { CreateCheckoutArgs, IPaymentService } from "../types";
import {
	findActiveSubscriptionForUser,
	markUserOnboardedFromPayment,
	upsertProviderSubscription,
} from "../subscription.repository";

function mapDokuStatus(status?: string): $Enums.SubscriptionStatus {
	switch (status?.toLowerCase()) {
		case "active":
		case "paid":
			return $Enums.SubscriptionStatus.active;
		case "pending":
			return $Enums.SubscriptionStatus.incomplete;
		case "cancelled":
		case "canceled":
			return $Enums.SubscriptionStatus.canceled;
		case "expired":
			return $Enums.SubscriptionStatus.expired;
		default:
			return $Enums.SubscriptionStatus.incomplete;
	}
}

export const dokuPaymentService: IPaymentService = {
	async createCheckout(input: CreateCheckoutArgs) {
		const session = input.session;
		const planName = input.plan as SubscriptionPlanName;
		const interval = input.interval as SubscriptionPlanInterval;
		const lookupKey = getLookupKey(planName, interval, "doku");
		const plan = getSubscriptionPlanFromLookupKey(lookupKey ?? "");

		if (!lookupKey || !plan) {
			fail(400, "Invalid subscription plan");
		}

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

		const amount =
			interval === SubscriptionPlanInterval.YEARLY
				? plan.price.yearly
				: plan.price.monthly;

		const referenceNo = `doku_${session.user.id}_${Date.now()}`;

		const result = await createDokuFlexiBillSubscription({
			planId: lookupKey,
			customerEmail: email,
			customerName: name,
			customerPhone: mobile,
			referenceNo,
		});

		const subscriptionId = result.response.subscription_id;
		const checkoutUrl =
			result.response.payment_url ??
			result.response.checkout_url;

		if (!checkoutUrl) {
			fail(500, "Failed to create checkout");
		}

		const now = new Date();
		const periodMonths =
			interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;
		const periodEnd = new Date(now);
		periodEnd.setMonth(periodEnd.getMonth() + periodMonths);

		await upsertProviderSubscription({
			id: subscriptionId,
			userId: session.user.id,
			provider: $Enums.PaymentProvider.doku,
			lookupKey,
			externalSubscriptionId: subscriptionId,
			productId: lookupKey,
			amount,
			interval,
			status: $Enums.SubscriptionStatus.incomplete,
			customerId: email,
			currentPeriodStart: now,
			currentPeriodEnd: periodEnd,
			startedAt: now,
			createdAt: now,
			modifiedAt: now,
		});

		return { success: true as const, checkoutUrl };
	},

	async openCustomerPortal({ userId }) {
		const subscription = await findActiveSubscriptionForUser(
			userId,
			$Enums.PaymentProvider.doku,
		);

		if (!subscription) {
			fail(404, "No active subscription found");
		}

		const dashboardUrl = isDokuProduction()
			? "https://dashboard.doku.com"
			: "https://dashboard.doku.com/business/demo";

		return {
			success: true as const,
			message: `${dashboardUrl} — manage your DOKU FlexiBill subscription from the merchant dashboard or cancel from this app.`,
		};
	},

	async cancelSubscription({ userId }) {
		const subscription = await findActiveSubscriptionForUser(
			userId,
			$Enums.PaymentProvider.doku,
		);

		if (!subscription?.externalSubscriptionId) {
			fail(404, "No active subscription found");
		}

		await cancelDokuFlexiBillSubscription(
			subscription.externalSubscriptionId,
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
	},

	async handleWebhook(payload, headers) {
		const rawBody =
			typeof payload === "string"
				? payload
				: JSON.stringify(payload);

		if (!verifyDokuWebhookSignature(rawBody, headers)) {
			fail(401, "Unauthorized");
		}

		const event = parseDokuWebhookPayload(payload);
		const subscriptionId = event.subscription_id ?? event.reference_no ?? "";
		const lookupKey = event.plan_id ?? "";

		if (!subscriptionId) {
			throw new Error("Subscription ID missing from DOKU webhook");
		}

		const existing = await db.subscription.findFirst({
			where: {
				OR: [
					{ externalSubscriptionId: subscriptionId },
					{ id: subscriptionId },
				],
			},
		});

		const customerEmail = event.customer_email?.toLowerCase();
		const user =
			existing?.userId
				? await db.user.findUnique({
						where: { id: existing.userId },
					})
				: customerEmail
					? await db.user.findUnique({
							where: { email: customerEmail },
						})
					: null;

		if (!user) {
			throw new Error("Unable to resolve user from DOKU webhook");
		}

		const plan = getSubscriptionPlanFromLookupKey(
			lookupKey || existing?.lookupKey || "",
		);
		const interval =
			getIntervalFromLookupKey(lookupKey || existing?.lookupKey || "") ??
			SubscriptionPlanInterval.MONTHLY;
		const amount =
			typeof event.amount === "number"
				? event.amount
				: (existing?.amount ??
					(plan
						? interval === SubscriptionPlanInterval.YEARLY
							? plan.price.yearly
							: plan.price.monthly
						: 0));

		const status = mapDokuStatus(event.status);
		const now = new Date();

		await upsertProviderSubscription({
			id: existing?.id ?? subscriptionId,
			userId: user.id,
			provider: $Enums.PaymentProvider.doku,
			lookupKey: lookupKey || existing?.lookupKey || subscriptionId,
			externalSubscriptionId: subscriptionId,
			productId: lookupKey || existing?.productId || subscriptionId,
			amount,
			interval: existing?.recurringInterval ?? interval,
			status,
			customerId: existing?.customerId ?? user.email,
			currentPeriodStart: existing?.currentPeriodStart ?? now,
			currentPeriodEnd: existing?.currentPeriodEnd ?? now,
			rawPayload: rawBody,
			modifiedAt: now,
			createdAt: existing?.createdAt,
		});

		if (status === $Enums.SubscriptionStatus.active) {
			await markUserOnboardedFromPayment(user.id);
		}
	},
};
