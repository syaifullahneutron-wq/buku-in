import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import type { SubscriptionDetailsResult } from "@repo/validations/subscription";

export async function getSubscriptionDetails(
	userId: string | undefined,
): Promise<SubscriptionDetailsResult> {
	if (!userId) {
		return { hasSubscription: false };
	}

	try {
		const userSubscriptions = await db.subscription.findMany({
			where: { userId },
			orderBy: { createdAt: "desc" },
		});

		if (!userSubscriptions.length) {
			return { hasSubscription: false };
		}

		const activeSubscription = userSubscriptions.find(
			(sub) =>
				(sub.status === $Enums.SubscriptionStatus.active ||
					sub.status === $Enums.SubscriptionStatus.trialing) &&
				new Date(sub.currentPeriodEnd) > new Date(),
		);

		if (!activeSubscription) {
			const latestSubscription = userSubscriptions[0];

			if (latestSubscription) {
				const now = new Date();
				const isExpired =
					new Date(latestSubscription.currentPeriodEnd) < now;
				const isCanceled =
					latestSubscription.status ===
					$Enums.SubscriptionStatus.canceled;

				return {
					hasSubscription: true,
					subscription: {
						id: latestSubscription.id,
						productId: latestSubscription.productId,
						status: latestSubscription.status,
						amount: latestSubscription.amount,
						currency: latestSubscription.currency,
						recurringInterval: latestSubscription.recurringInterval,
						currentPeriodStart:
							latestSubscription.currentPeriodStart,
						currentPeriodEnd: latestSubscription.currentPeriodEnd,
						cancelAtPeriodEnd: latestSubscription.cancelAtPeriodEnd,
						canceledAt: latestSubscription.canceledAt,
						organizationId: null,
					},
					error: isCanceled
						? "Subscription has been canceled"
						: isExpired
							? "Subscription has expired"
							: "Subscription is not active",
					errorType: isCanceled
						? "CANCELED"
						: isExpired
							? "EXPIRED"
							: "GENERAL",
				};
			}

			return { hasSubscription: false };
		}

		return {
			hasSubscription: true,
			subscription: {
				id: activeSubscription.id,
				productId: activeSubscription.productId,
				status: activeSubscription.status,
				amount: activeSubscription.amount,
				currency: activeSubscription.currency,
				recurringInterval: activeSubscription.recurringInterval,
				currentPeriodStart: activeSubscription.currentPeriodStart,
				currentPeriodEnd: activeSubscription.currentPeriodEnd,
				cancelAtPeriodEnd: activeSubscription.cancelAtPeriodEnd,
				canceledAt: activeSubscription.canceledAt,
				organizationId: null,
			},
		};
	} catch {
		return {
			hasSubscription: false,
			error: "Failed to load subscription details",
			errorType: "GENERAL",
		};
	}
}
