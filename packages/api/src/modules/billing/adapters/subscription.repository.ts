import { db } from "@repo/database";
import { $Enums } from "@repo/database";

function addMonths(date: Date, months: number) {
	const next = new Date(date);
	next.setMonth(next.getMonth() + months);
	return next;
}

export type UpsertProviderSubscriptionInput = {
	id: string;
	userId: string;
	provider: $Enums.PaymentProvider;
	lookupKey: string;
	externalSubscriptionId: string;
	productId: string;
	amount: number;
	currency?: string;
	interval: string;
	status: $Enums.SubscriptionStatus;
	customerId: string;
	currentPeriodStart?: Date;
	currentPeriodEnd?: Date;
	cancelAtPeriodEnd?: boolean;
	canceledAt?: Date | null;
	startedAt?: Date;
	endsAt?: Date | null;
	endedAt?: Date | null;
	rawPayload?: string | null;
	createdAt?: Date;
	modifiedAt?: Date;
};

export async function upsertProviderSubscription(
	input: UpsertProviderSubscriptionInput,
) {
	const now = new Date();
	const periodMonths = input.interval === "yearly" ? 12 : 1;
	const periodStart = input.currentPeriodStart ?? now;
	const periodEnd =
		input.currentPeriodEnd ?? addMonths(periodStart, periodMonths);

	await db.subscription.upsert({
		where: { id: input.id },
		update: {
			modifiedAt: input.modifiedAt ?? now,
			amount: input.amount,
			currency: input.currency ?? "IDR",
			recurringInterval: input.interval,
			status: input.status,
			currentPeriodStart: periodStart,
			currentPeriodEnd: periodEnd,
			cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? false,
			canceledAt: input.canceledAt ?? null,
			startedAt: input.startedAt ?? periodStart,
			endsAt: input.endsAt ?? null,
			endedAt: input.endedAt ?? null,
			customerId: input.customerId,
			productId: input.productId,
			provider: input.provider,
			lookupKey: input.lookupKey,
			externalSubscriptionId: input.externalSubscriptionId,
			rawPayload: input.rawPayload ?? null,
			userId: input.userId,
		},
		create: {
			id: input.id,
			createdAt: input.createdAt ?? now,
			modifiedAt: input.modifiedAt ?? now,
			amount: input.amount,
			currency: input.currency ?? "IDR",
			recurringInterval: input.interval,
			status: input.status,
			currentPeriodStart: periodStart,
			currentPeriodEnd: periodEnd,
			cancelAtPeriodEnd: input.cancelAtPeriodEnd ?? false,
			canceledAt: input.canceledAt ?? null,
			startedAt: input.startedAt ?? periodStart,
			endsAt: input.endsAt ?? null,
			endedAt: input.endedAt ?? null,
			customerId: input.customerId,
			productId: input.productId,
			provider: input.provider,
			lookupKey: input.lookupKey,
			externalSubscriptionId: input.externalSubscriptionId,
			rawPayload: input.rawPayload ?? null,
			userId: input.userId,
		},
	});
}

export async function findActiveSubscriptionForUser(
	userId: string,
	provider: $Enums.PaymentProvider,
) {
	return db.subscription.findFirst({
		where: {
			userId,
			provider,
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
}

export async function markUserOnboardedFromPayment(userId: string) {
	await db.user.update({
		where: { id: userId },
		data: { hasOnboarded: true, role: $Enums.Role.USER },
	});
}
