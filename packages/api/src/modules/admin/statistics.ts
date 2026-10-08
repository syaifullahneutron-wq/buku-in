import { db } from "@repo/database";
import { $Enums } from "@repo/database";
import {
	getSubscriptionPlanFromLookupKey,
	getSubscriptionPlanFromProductId,
	getSubscriptionPlanFromTierId,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import { eachDayOfInterval, endOfDay, format, startOfDay } from "date-fns";
import type { UserStatisticsInputData } from "@repo/validations/admin";

function getAllDaysBetweenTwoDates(fromDate: Date, toDate: Date) {
	return eachDayOfInterval({
		start: startOfDay(fromDate),
		end: endOfDay(toDate),
	});
}

export async function getUsersStatistics(data: UserStatisticsInputData) {
	const allDaysBetween = getAllDaysBetweenTwoDates(data.from, data.to);

	const dailyCounts = await db.$queryRaw<
		Array<{ day: Date; count: bigint }>
	>`
		SELECT DATE("createdAt") AS day, COUNT(*)::bigint AS count
		FROM "user"
		WHERE "createdAt" >= ${data.from}
			AND "createdAt" <= ${data.to}
		GROUP BY DATE("createdAt")
		ORDER BY day ASC
	`;

	const usersByDate = dailyCounts.reduce<Record<string, number>>(
		(acc, row) => {
			const key = row.day.toISOString().slice(0, 10);
			acc[key] = Number(row.count);
			return acc;
		},
		{},
	);

	let totalUsers = 0;
	const totalUserStatistics = allDaysBetween.map((date) => {
		const dateString = format(date, "yyyy-MM-dd");
		totalUsers += usersByDate[dateString] || 0;
		return { name: dateString, users: totalUsers };
	});

	const newUserStatistics = allDaysBetween.map((date) => {
		const dateString = format(date, "yyyy-MM-dd");
		return { name: dateString, users: usersByDate[dateString] || 0 };
	});

	return { totalUserStatistics, newUserStatistics };
}

function resolveSubscriptionPlan(group: {
	lookupKey: string | null;
	membershipTierId: string | null;
	productId: string | null;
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

export async function getSubscriptionStatistics() {
	const grouped = await db.subscription.groupBy({
		by: ["status", "productId", "membershipTierId", "lookupKey"],
		_count: { _all: true },
	});

	const groups = grouped.map((row) => ({
		status: row.status,
		productId: row.productId,
		membershipTierId: row.membershipTierId,
		lookupKey: row.lookupKey,
		count: row._count._all,
	}));

	const withPlan = groups.map((group) => {
		const subscriptionPlan = resolveSubscriptionPlan(group);

		return {
			subscriptionPlan: subscriptionPlan?.name ?? null,
			status: group.status,
			count: group.count,
		};
	});

	const subscriptionCounts = {
		totalTrials: withPlan
			.filter(
				(subscription) =>
					subscription.status === $Enums.SubscriptionStatus.trialing,
			)
			.reduce((sum, item) => sum + item.count, 0),
		totalActive: withPlan
			.filter(
				(subscription) =>
					subscription.status === $Enums.SubscriptionStatus.active,
			)
			.reduce((sum, item) => sum + item.count, 0),
		totalSubscriptions: withPlan
			.filter((subscription) => subscription.subscriptionPlan !== null)
			.reduce((sum, item) => sum + item.count, 0),
	};

	const initialStatusCounts: Record<$Enums.SubscriptionStatus, number> = {
		[$Enums.SubscriptionStatus.active]: 0,
		[$Enums.SubscriptionStatus.trialing]: 0,
		[$Enums.SubscriptionStatus.canceled]: 0,
		[$Enums.SubscriptionStatus.expired]: 0,
		[$Enums.SubscriptionStatus.incomplete]: 0,
	};

	const subscriptionStatistics = Object.values(SubscriptionPlanName).map(
		(subscriptionPlan) => ({
			...initialStatusCounts,
			name: subscriptionPlan,
		}),
	);

	groups.forEach((group) => {
		const subscriptionPlan = resolveSubscriptionPlan(group);

		if (!subscriptionPlan?.name) return;

		const subscriptionStatusCount = subscriptionStatistics.find(
			(item) => item.name === subscriptionPlan.name,
		);

		if (
			subscriptionStatusCount &&
			group.status in initialStatusCounts
		) {
			subscriptionStatusCount[group.status] += group.count;
		}
	});

	return { subscriptionCounts, subscriptionStatistics };
}
