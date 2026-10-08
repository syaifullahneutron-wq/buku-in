import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import { env } from "@repo/env";
import {
	cancelPolarSubscription,
	createPolarCheckout,
	createPolarCustomerPortalSession,
	parsePolarWebhookPayload,
	verifyPolarWebhookSignature,
} from "@repo/payments/polar";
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

function mapPolarStatus(
	status?: string,
): $Enums.SubscriptionStatus {
	switch (status?.toLowerCase()) {
		case "active":
			return $Enums.SubscriptionStatus.active;
		case "trialing":
			return $Enums.SubscriptionStatus.trialing;
		case "canceled":
		case "cancelled":
			return $Enums.SubscriptionStatus.canceled;
		case "past_due":
		case "incomplete":
			return $Enums.SubscriptionStatus.incomplete;
		case "expired":
			return $Enums.SubscriptionStatus.expired;
		default:
			return $Enums.SubscriptionStatus.incomplete;
	}
}

export const polarPaymentService: IPaymentService = {
	async createCheckout(input: CreateCheckoutArgs) {
		const session = input.session;
		const planName = input.plan as SubscriptionPlanName;
		const interval = input.interval as SubscriptionPlanInterval;
		const lookupKey = getLookupKey(planName, interval, "polar");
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

		const checkout = await createPolarCheckout({
			productId: lookupKey,
			customerEmail: email,
			customerName: name,
			metadata: {
				userId: session.user.id,
				lookupKey,
				interval,
			},
			successUrl: `${env.NEXT_PUBLIC_SAAS_URL}/billing`,
		});

		const now = new Date();
		const periodMonths =
			interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;
		const periodEnd = new Date(now);
		periodEnd.setMonth(periodEnd.getMonth() + periodMonths);

		await upsertProviderSubscription({
			id: checkout.id,
			userId: session.user.id,
			provider: $Enums.PaymentProvider.polar,
			lookupKey,
			externalSubscriptionId: checkout.id,
			productId: lookupKey,
			amount,
			currency: "USD",
			interval,
			status: $Enums.SubscriptionStatus.incomplete,
			customerId: email,
			currentPeriodStart: now,
			currentPeriodEnd: periodEnd,
			startedAt: now,
			createdAt: now,
			modifiedAt: now,
		});

		return { success: true as const, checkoutUrl: checkout.url };
	},

	async openCustomerPortal({ email, userId }) {
		const subscription = await findActiveSubscriptionForUser(
			userId,
			$Enums.PaymentProvider.polar,
		);

		if (!subscription?.customerId) {
			fail(404, "No active subscription found");
		}

		const portal = await createPolarCustomerPortalSession({
			customerId: subscription.customerId,
			returnUrl: `${env.NEXT_PUBLIC_SAAS_URL}/billing`,
		});

		return {
			success: true as const,
			message: portal.customer_portal_url,
		};
	},

	async cancelSubscription({ userId }) {
		const subscription = await findActiveSubscriptionForUser(
			userId,
			$Enums.PaymentProvider.polar,
		);

		if (!subscription?.externalSubscriptionId) {
			fail(404, "No active subscription found");
		}

		await cancelPolarSubscription(subscription.externalSubscriptionId);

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

		if (!verifyPolarWebhookSignature(rawBody, headers)) {
			fail(401, "Unauthorized");
		}

		const event = parsePolarWebhookPayload(payload);
		const data = event.data ?? {};
		const metadata = data.metadata ?? {};
		const userId = metadata.userId;
		const lookupKey =
			metadata.lookupKey ?? data.product_id ?? "";
		const plan = getSubscriptionPlanFromLookupKey(lookupKey);
		const interval =
			getIntervalFromLookupKey(lookupKey) ??
			SubscriptionPlanInterval.MONTHLY;
		const amount =
			typeof data.amount === "number"
				? data.amount
				: plan
					? interval === SubscriptionPlanInterval.YEARLY
						? plan.price.yearly
						: plan.price.monthly
					: 0;

		const customerEmail =
			data.customer?.email?.toLowerCase() ?? null;
		const user =
			userId
				? await db.user.findUnique({ where: { id: userId } })
				: customerEmail
					? await db.user.findUnique({
							where: { email: customerEmail },
						})
					: null;

		if (!user) {
			throw new Error("Unable to resolve user from Polar webhook");
		}

		const subscriptionId = data.id ?? `polar_${Date.now()}`;
		const status = mapPolarStatus(data.status);
		const now = new Date();

		await upsertProviderSubscription({
			id: subscriptionId,
			userId: user.id,
			provider: $Enums.PaymentProvider.polar,
			lookupKey: lookupKey || (data.product_id ?? subscriptionId),
			externalSubscriptionId: subscriptionId,
			productId: data.product_id ?? lookupKey,
			amount,
			currency: data.currency ?? "USD",
			interval: data.recurring_interval ?? interval,
			status,
			customerId: data.customer_id ?? data.customer?.id ?? user.email,
			currentPeriodStart: data.current_period_start
				? new Date(data.current_period_start)
				: now,
			currentPeriodEnd: data.current_period_end
				? new Date(data.current_period_end)
				: now,
			rawPayload: rawBody,
			modifiedAt: now,
		});

		if (
			status === $Enums.SubscriptionStatus.active ||
			status === $Enums.SubscriptionStatus.trialing
		) {
			await markUserOnboardedFromPayment(user.id);
		}
	},
};
