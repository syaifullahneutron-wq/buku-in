"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { api, handle } from "@/lib/api";

const barColors = {
	active: "#8884d8",
	trialing: "#82ca9d",
	canceled: "#ff7300",
	expired: "#ff0000",
	incomplete: "#F9EE02",
};

export const subscriptionStatisticsQueryKey = [
	"subscription-statistics",
] as const;

export type SubscriptionStatisticsData = {
	subscriptionCounts: {
		totalTrials: number;
		totalActive: number;
		totalSubscriptions: number;
	};
	subscriptionStatistics: Array<{
		name: string;
		active: number;
		trialing: number;
		canceled: number;
		expired: number;
		incomplete: number;
	}>;
};

export function useSubscriptionStatistics(
	initialData?: SubscriptionStatisticsData,
) {
	const subscriptionStatisticsQuery = useQuery({
		queryKey: subscriptionStatisticsQueryKey,
		queryFn: () =>
			handle<SubscriptionStatisticsData>(
				api.admin.statistics.subscriptions.$get(),
			),
		initialData,
		placeholderData: keepPreviousData,
	});

	return { subscriptionStatisticsQuery, barColors };
}
