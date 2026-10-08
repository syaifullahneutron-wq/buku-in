import {
	getSubscriptionPlanFromLookupKey,
	getSubscriptionPlanFromProductId,
	getSubscriptionPlanFromTierId,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import {
	SubscriptionChartData,
	SubscriptionCounts,
	SubscriptionWithPlanName,
	SubscriptionWithProductId,
	UsersAndDaysBetween,
	UsersCreatedAt,
} from "@/app/(dashboard)/admin/_types/admin.types";
import { $Enums } from "@repo/database/enums";
import { format } from "date-fns";
import { convertDateToFullYear } from "@repo/shared/date";

function resolveSubscriptionPlan(group: {
	lookupKey?: string | null;
	membershipTierId?: string | null;
	productId?: string | null;
}) {
	return (
		(group.lookupKey
			? getSubscriptionPlanFromLookupKey(group.lookupKey)
			: null) ??
		(group.membershipTierId
			? getSubscriptionPlanFromTierId(group.membershipTierId)
			: null) ??
		getSubscriptionPlanFromProductId(group.productId ?? "")
	);
}

export function getSubscriptionsWithPlanName(
	subscriptions: (SubscriptionWithProductId & {
		membershipTierId?: string | null;
		lookupKey?: string | null;
	})[],
): SubscriptionWithPlanName[] {
	return subscriptions.map((subscription) => {
		const subscriptionPlan = resolveSubscriptionPlan(subscription);

		return {
			subscriptionPlan: subscriptionPlan?.name ?? null,
			status: subscription.status,
		};
	});
}

export function calculateSubscriptionCounts(
	subscriptions: SubscriptionWithPlanName[],
): SubscriptionCounts {
	const totalTrials = subscriptions.filter(
		(subscription) =>
			subscription.status === $Enums.SubscriptionStatus.trialing,
	).length;

	const totalActive = subscriptions.filter(
		(subscription) =>
			subscription.status === $Enums.SubscriptionStatus.active,
	).length;

	const totalSubscriptions = subscriptions.filter(
		(subscription) => subscription.subscriptionPlan !== null,
	).length;

	return { totalTrials, totalActive, totalSubscriptions };
}

export function generateSubscriptionChartData(
	subscriptions: SubscriptionWithPlanName[],
): SubscriptionChartData[] {
	const initialStatusCounts: Record<$Enums.SubscriptionStatus, number> = {
		[$Enums.SubscriptionStatus.active]: 0,
		[$Enums.SubscriptionStatus.trialing]: 0,
		[$Enums.SubscriptionStatus.canceled]: 0,
		[$Enums.SubscriptionStatus.expired]: 0,
		[$Enums.SubscriptionStatus.incomplete]: 0,
	};

	const subscriptionStatusCounts = Object.values(SubscriptionPlanName).map(
		(subscriptionPlan) => {
			return {
				...initialStatusCounts,
				name: subscriptionPlan,
			};
		},
	);

	subscriptions.forEach((subscription) => {
		if (!subscription.subscriptionPlan || !subscription.status) return;

		const subscriptionStatusCount = subscriptionStatusCounts.find(
			(item) => item.name === subscription.subscriptionPlan,
		);

		if (
			subscriptionStatusCount &&
			subscription.status in initialStatusCounts
		) {
			subscriptionStatusCount[subscription.status]++;
		}
	});

	return subscriptionStatusCounts;
}

export function generateTotalUsersChartData({
	allDaysBetween,
	users,
}: UsersAndDaysBetween) {
	const usersByDate = users.reduce<Record<string, number>>((acc, user) => {
		const date = format(user.createdAt, "yyyy-MM-dd");
		acc[date] = (acc[date] || 0) + 1;
		return acc;
	}, {});

	return generateTotalUsersChartDataFromCounts({
		usersByDate,
		allDaysBetween,
	});
}

export function generateTotalUsersChartDataFromCounts({
	allDaysBetween,
	usersByDate,
}: {
	allDaysBetween: Date[];
	usersByDate: Record<string, number>;
}) {
	let totalUsers = 0;

	return allDaysBetween.map((date) => {
		const dateString = format(date, "yyyy-MM-dd");
		totalUsers += usersByDate[dateString] || 0;
		return {
			name: dateString,
			users: totalUsers,
		};
	});
}

export function generateNewUsersChartData(data: UsersAndDaysBetween) {
	const usersByDate = groupUsersByCreationDate(data.users);
	return generateNewUsersChartDataFromCounts({
		usersByDate,
		allDaysBetween: data.allDaysBetween,
	});
}

export function generateNewUsersChartDataFromCounts({
	allDaysBetween,
	usersByDate,
}: {
	allDaysBetween: Date[];
	usersByDate: Record<string, number>;
}) {
	return convertToNamedAmountArray(allDaysBetween, usersByDate);
}

export function calculateSubscriptionCountsFromGroups(
	groups: Array<{
		status: $Enums.SubscriptionStatus;
		productId: string | null;
		membershipTierId: string | null;
		lookupKey: string | null;
		count: number;
	}>,
): SubscriptionCounts {
	const withPlan = groups.map((group) => {
		const subscriptionPlan = resolveSubscriptionPlan(group);

		return {
			subscriptionPlan: subscriptionPlan?.name ?? null,
			status: group.status,
			count: group.count,
		};
	});

	const totalTrials = withPlan
		.filter(
			(subscription) =>
				subscription.status === $Enums.SubscriptionStatus.trialing,
		)
		.reduce((sum, item) => sum + item.count, 0);

	const totalActive = withPlan
		.filter(
			(subscription) =>
				subscription.status === $Enums.SubscriptionStatus.active,
		)
		.reduce((sum, item) => sum + item.count, 0);

	const totalSubscriptions = withPlan
		.filter((subscription) => subscription.subscriptionPlan !== null)
		.reduce((sum, item) => sum + item.count, 0);

	return { totalTrials, totalActive, totalSubscriptions };
}

export function generateSubscriptionChartDataFromGroups(
	groups: Array<{
		status: $Enums.SubscriptionStatus;
		productId: string | null;
		membershipTierId: string | null;
		lookupKey: string | null;
		count: number;
	}>,
): SubscriptionChartData[] {
	const initialStatusCounts: Record<$Enums.SubscriptionStatus, number> = {
		[$Enums.SubscriptionStatus.active]: 0,
		[$Enums.SubscriptionStatus.trialing]: 0,
		[$Enums.SubscriptionStatus.canceled]: 0,
		[$Enums.SubscriptionStatus.expired]: 0,
		[$Enums.SubscriptionStatus.incomplete]: 0,
	};

	const subscriptionStatusCounts = Object.values(SubscriptionPlanName).map(
		(subscriptionPlan) => {
			return {
				...initialStatusCounts,
				name: subscriptionPlan,
			};
		},
	);

	groups.forEach((group) => {
		const subscriptionPlan = resolveSubscriptionPlan(group);

		if (!subscriptionPlan?.name) return;

		const subscriptionStatusCount = subscriptionStatusCounts.find(
			(item) => item.name === subscriptionPlan.name,
		);

		if (
			subscriptionStatusCount &&
			group.status in initialStatusCounts
		) {
			subscriptionStatusCount[group.status] += group.count;
		}
	});

	return subscriptionStatusCounts;
}

export function groupUsersByCreationDate(users: UsersCreatedAt) {
	return users.reduce(
		(acc, user) => {
			const date = convertDateToFullYear(user.createdAt);
			if (!acc[date]) {
				acc[date] = 0;
			}
			acc[date]++;
			return acc;
		},
		{} as Record<string, number>,
	);
}

export function convertToNamedAmountArray(
	allDaysBetween: Date[],
	usersByDate: Record<string, number>,
) {
	return allDaysBetween.map((date) => {
		const dateString = format(date, "yyyy-MM-dd");
		return {
			name: dateString,
			users: usersByDate[dateString] || 0,
		};
	});
}
