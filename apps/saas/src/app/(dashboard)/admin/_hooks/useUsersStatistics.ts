"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useAdminContext } from "@/app/(dashboard)/admin/_contexts/adminContext";
import { api, handle } from "@/lib/api";

const lineColors = {
	users: "#0071e3",
};

export const usersStatisticsQueryKey = ["users-statistics"] as const;

export type UsersStatisticsData = {
	totalUserStatistics: { name: string; users: number }[];
	newUserStatistics: { name: string; users: number }[];
};

export function useUsersStatistics(initialData?: UsersStatisticsData) {
	const { dateRange } = useAdminContext();
	const from = dateRange?.from ?? new Date();
	const to = dateRange?.to ?? new Date();

	const usersStatisticsQuery = useQuery({
		queryKey: [
			...usersStatisticsQueryKey,
			from.toISOString(),
			to.toISOString(),
		],
		queryFn: () =>
			handle<UsersStatisticsData>(
				api.admin.statistics.users.$get({
					query: {
						from: from.toISOString(),
						to: to.toISOString(),
					},
				}),
			),
		initialData,
		placeholderData: keepPreviousData,
	});

	return { usersStatisticsQuery, lineColors };
}
