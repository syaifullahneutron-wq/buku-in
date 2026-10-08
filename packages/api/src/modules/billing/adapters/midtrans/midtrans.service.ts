import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import { env, isMidtransProduction } from "@repo/env";
import {
	createMidtransSubscription,
	disableMidtransSubscription,
	parseMidtransWebhookPayload,
	verifyMidtransWebhookSignature,
} from "@repo/payments/midtrans";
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

function mapMidtransStatus(
	status?: string,
): $Enums.SubscriptionStatus {
	switch (status?.toLowerCase()) {
		case "settlement":
		case "capture":
		case "active":
			return $Enums.SubscriptionStatus.active;
		case "pending":
			return $Enums.SubscriptionStatus.incomplete;
		case "cancel":
		case "deny":
		case "expire":
			return $Enums.SubscriptionStatus.canceled;
		default:
			return $Enums.SubscriptionStatus.incomplete;
	}
}

export const midtransPaymentService: IPaymentService = {
	async createCheckout(input: CreateCheckoutArgs) {
		const session = input.session;
		const planName = input.plan as SubscriptionPlanName;
		const interval = input.interval as SubscriptionPlanInterval;
		const lookupKey = getLookupKey(planName, interval, "midtrans");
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

		const orderId = `midtrans_${session.user.id}_${Date.now()}`;

		const subscription = await createMidtransSubscription({
			planId: lookupKey,
			customerEmail: email,
			customerName: name,
			customerPhone: mobile,
			orderId,
		});

		const checkoutUrl = subscription.redirect_url;
		if (!checkoutUrl) {
			fail(500, "Failed to create checkout");
		}

		const now = new Date();
		const periodMonths =
			interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;
		const periodEnd = new Date(now);
		periodEnd.setMonth(periodEnd.getMonth() + periodMonths);

		await upsertProviderSubscription({
			id: subscription.id,
			userId: session.user.id,
			provider: $Enums.PaymentProvider.midtrans,
			lookupKey,
			externalSubscriptionId: subscription.id,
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
			$Enums.PaymentProvider.midtrans,
		);

		if (!subscription) {
			fail(404, "No active subscription found");
		}

		const dashboardUrl = isMidtransProduction()
			? "https://dashboard.midtrans.com"
			: "https://dashboard.sandbox.midtrans.com";

		return {
			success: true as const,
			message: `${dashboardUrl} — manage your Midtrans subscription from the merchant dashboard or cancel from this app.`,
		};
	},

	async cancelSubscription({ userId }) {
		const subscription = await findActiveSubscriptionForUser(
			userId,
			$Enums.PaymentProvider.midtrans,
		);

		if (!subscription?.externalSubscriptionId) {
			fail(404, "No active subscription found");
		}

		await disableMidtransSubscription(subscription.externalSubscriptionId);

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

		const signatureKey =
			headers.get("x-midtrans-signature") ||
			(parseMidtransWebhookPayload(payload).signature_key ?? null);

		if (!verifyMidtransWebhookSignature(rawBody, signatureKey)) {
			fail(401, "Unauthorized");
		}

		const event = parseMidtransWebhookPayload(payload);
		const subscriptionId =
			event.subscription_id ?? event.order_id ?? "";
		const lookupKey = event.plan_id ?? "";

		if (!subscriptionId) {
			throw new Error("Subscription ID missing from Midtrans webhook");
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
			throw new Error("Unable to resolve user from Midtrans webhook");
		}

		const plan = getSubscriptionPlanFromLookupKey(
			lookupKey || existing?.lookupKey || "",
		);
		const interval =
			getIntervalFromLookupKey(lookupKey || existing?.lookupKey || "") ??
			SubscriptionPlanInterval.MONTHLY;
		const amount =
			existing?.amount ??
			(plan
				? interval === SubscriptionPlanInterval.YEARLY
					? plan.price.yearly
					: plan.price.monthly
				: 0);

		const status = mapMidtransStatus(event.transaction_status);
		const now = new Date();

		await upsertProviderSubscription({
			id: existing?.id ?? subscriptionId,
			userId: user.id,
			provider: $Enums.PaymentProvider.midtrans,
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
