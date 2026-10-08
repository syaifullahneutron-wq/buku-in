import type { PaymentProviderId } from "./provider";
import type { SubscriptionPlan } from "./types";

export type { SubscriptionPlan };

/**
 * Name of the subscription plan.
 */
export enum SubscriptionPlanName {
	STARTER = "STARTER",
}

export enum SubscriptionPlanInterval {
	MONTHLY = "monthly",
	YEARLY = "yearly",
}

const isDevelopment = process.env.NODE_ENV === "development";

const starterLookupKeys = {
	mayar: {
		productId: isDevelopment ? "SANDBOX_PRODUCT_ID" : "PROD_PRODUCT_ID",
		tierIds: {
			monthly: isDevelopment
				? "SANDBOX_TIER_MONTHLY"
				: "PROD_TIER_MONTHLY",
			yearly: isDevelopment ? "SANDBOX_TIER_YEARLY" : "PROD_TIER_YEARLY",
		},
	},
	polar: {
		productIds: {
			monthly: isDevelopment
				? "SANDBOX_POLAR_PRODUCT_MONTHLY"
				: "PROD_POLAR_PRODUCT_MONTHLY",
			yearly: isDevelopment
				? "SANDBOX_POLAR_PRODUCT_YEARLY"
				: "PROD_POLAR_PRODUCT_YEARLY",
		},
	},
	midtrans: {
		planIds: {
			monthly: isDevelopment
				? "SANDBOX_MIDTRANS_PLAN_MONTHLY"
				: "PROD_MIDTRANS_PLAN_MONTHLY",
			yearly: isDevelopment
				? "SANDBOX_MIDTRANS_PLAN_YEARLY"
				: "PROD_MIDTRANS_PLAN_YEARLY",
		},
	},
	doku: {
		flexibillPlanIds: {
			monthly: isDevelopment
				? "SANDBOX_DOKU_FLEXIBILL_MONTHLY"
				: "PROD_DOKU_FLEXIBILL_MONTHLY",
			yearly: isDevelopment
				? "SANDBOX_DOKU_FLEXIBILL_YEARLY"
				: "PROD_DOKU_FLEXIBILL_YEARLY",
		},
	},
} as const;

/**
 * Subscription plans — display prices and per-provider lookup keys.
 */
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
	{
		name: SubscriptionPlanName.STARTER,
		price: { monthly: 200000, yearly: 150000 },
		lookupKeys: starterLookupKeys,
		slug: "starter",
		features: [
			{ id: "feature1", included: true },
			{ id: "feature2", included: true },
			{ id: "feature3", included: true },
			{ id: "feature4", included: false },
			{ id: "feature5", included: false },
			{ id: "feature6", included: false },
		],
		color: "bg-primary",
		buttonClassName: "w-full font-bold",
	},
] as const;

export function getLookupKey(
	planName: SubscriptionPlanName,
	interval: SubscriptionPlanInterval,
	provider: PaymentProviderId,
): string | null {
	const plan = SUBSCRIPTION_PLANS.find((p) => p.name === planName);
	if (!plan) return null;

	switch (provider) {
		case "mayar":
			return plan.lookupKeys.mayar.tierIds[interval];
		case "polar":
			return plan.lookupKeys.polar.productIds[interval];
		case "midtrans":
			return plan.lookupKeys.midtrans.planIds[interval];
		case "doku":
			return plan.lookupKeys.doku.flexibillPlanIds[interval];
		default:
			return null;
	}
}

export function getMayarProductId(planName: SubscriptionPlanName) {
	return (
		SUBSCRIPTION_PLANS.find((p) => p.name === planName)?.lookupKeys.mayar
			.productId ?? null
	);
}

export function getMayarTierId(
	planName: SubscriptionPlanName,
	interval: SubscriptionPlanInterval,
) {
	return getLookupKey(planName, interval, "mayar");
}

export function getMembershipMonthlyPeriod(
	interval: SubscriptionPlanInterval,
): number {
	return interval === SubscriptionPlanInterval.YEARLY ? 12 : 1;
}

function planMatchesLookupKey(plan: SubscriptionPlan, lookupKey: string) {
	const keys = plan.lookupKeys;
	return (
		keys.mayar.productId === lookupKey ||
		Object.values(keys.mayar.tierIds).includes(lookupKey) ||
		Object.values(keys.polar.productIds).includes(lookupKey) ||
		Object.values(keys.midtrans.planIds).includes(lookupKey) ||
		Object.values(keys.doku.flexibillPlanIds).includes(lookupKey)
	);
}

export function getSubscriptionPlanFromLookupKey(lookupKey: string) {
	return (
		SUBSCRIPTION_PLANS.find((plan) => planMatchesLookupKey(plan, lookupKey)) ??
		null
	);
}

export function getSubscriptionPlanNameFromLookupKey(lookupKey: string) {
	return getSubscriptionPlanFromLookupKey(lookupKey)?.name;
}

export function getSubscriptionPlanNameFromTierId(tierId: string) {
	return getSubscriptionPlanNameFromLookupKey(tierId);
}

export function getSubscriptionPlanNameFromProductId(productId: string) {
	return getSubscriptionPlanNameFromLookupKey(productId);
}

export function getSubscriptionPlanFromTierId(tierId: string) {
	return getSubscriptionPlanFromLookupKey(tierId);
}

export function getSubscriptionPlanFromProductId(productId: string) {
	return getSubscriptionPlanFromLookupKey(productId);
}

export function getIntervalFromLookupKey(
	lookupKey: string,
): SubscriptionPlanInterval | null {
	for (const plan of SUBSCRIPTION_PLANS) {
		if (
			plan.lookupKeys.mayar.tierIds.monthly === lookupKey ||
			plan.lookupKeys.polar.productIds.monthly === lookupKey ||
			plan.lookupKeys.midtrans.planIds.monthly === lookupKey ||
			plan.lookupKeys.doku.flexibillPlanIds.monthly === lookupKey
		) {
			return SubscriptionPlanInterval.MONTHLY;
		}
		if (
			plan.lookupKeys.mayar.tierIds.yearly === lookupKey ||
			plan.lookupKeys.polar.productIds.yearly === lookupKey ||
			plan.lookupKeys.midtrans.planIds.yearly === lookupKey ||
			plan.lookupKeys.doku.flexibillPlanIds.yearly === lookupKey
		) {
			return SubscriptionPlanInterval.YEARLY;
		}
	}
	return null;
}

/** @deprecated Prefer getIntervalFromLookupKey */
export function getIntervalFromTierId(
	tierId: string,
): SubscriptionPlanInterval | null {
	return getIntervalFromLookupKey(tierId);
}
