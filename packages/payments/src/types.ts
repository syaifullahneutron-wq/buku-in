import type { SubscriptionPlanName } from "./subscription-plans";
import type { MayarWebhookSchema } from "@repo/validations/subscription/mayar-webhook";
import type { PlanLookupKeys } from "./lookup-keys";

export type { PlanLookupKeys };

export type MayarWebhookEventType =
	| "payment.received"
	| "payment.reminder"
	| "membership.newMemberRegistered"
	| "membership.memberUnsubscribed"
	| "membership.memberExpired"
	| "membership.changeTierMemberRegistered";

export type MayarWebhookPayload = MayarWebhookSchema;

export type SubscriptionPlan = {
	name: SubscriptionPlanName;
	price: {
		monthly: number;
		yearly: number;
	};
	lookupKeys: PlanLookupKeys;
	slug: string;
	color: string;
	buttonClassName: string;
	features: { id: string; included: boolean }[];
};
