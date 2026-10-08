"use client";

import { CircleDollarSign, Handshake, User } from "lucide-react";
import { Hero } from "../Hero/Hero";
import { StatsCard } from "../StatsCard/StatsCard";
import { TotalUsersChart } from "../TotalUsersChart/TotalUsersChart";
import { NewUsersChart } from "../NewUsersChart/NewUsersChart";
import { ActiveSubsBarChart } from "../ActiveSubsBarChart/ActiveSubsBarChart";
import { useUsersStatistics } from "../../_hooks/useUsersStatistics";
import { useSubscriptionStatistics } from "../../_hooks/useSubscriptionStatistics";
import type { UsersStatisticsData } from "../../_hooks/useUsersStatistics";
import type { SubscriptionStatisticsData } from "../../_hooks/useSubscriptionStatistics";
import { useTranslations } from "next-intl";

type AdminPageProps = {
	initialUsersStatistics: UsersStatisticsData;
	initialSubscriptionStatistics: SubscriptionStatisticsData;
};

export function AdminPage({
	initialUsersStatistics,
	initialSubscriptionStatistics,
}: AdminPageProps) {
	const t = useTranslations("admin");
	const { usersStatisticsQuery, lineColors } = useUsersStatistics(
		initialUsersStatistics,
	);
	const { subscriptionStatisticsQuery, barColors } =
		useSubscriptionStatistics(initialSubscriptionStatistics);
	const isLoading = usersStatisticsQuery.isFetching;

	async function handleGenerate() {
		await usersStatisticsQuery.refetch();
	}

	const usersData = usersStatisticsQuery.data ?? initialUsersStatistics;
	const subscriptionData =
		subscriptionStatisticsQuery.data ?? initialSubscriptionStatistics;

	return (
		<div className="flex flex-col gap-4">
			<Hero isPending={isLoading} onGenerateClick={handleGenerate} />

			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<StatsCard
					icon={<User className="size-4 text-muted-foreground" />}
					number={
						subscriptionData.subscriptionCounts
							?.totalSubscriptions ?? 0
					}
					title={t("subscriptions")}
					content={t("subscriptionsHint")}
				/>
				<StatsCard
					icon={
						<CircleDollarSign className="size-4 text-muted-foreground" />
					}
					number={
						subscriptionData.subscriptionCounts?.totalActive ?? 0
					}
					title={t("activeSubscriptions")}
					content={t("activeSubscriptionsHint")}
				/>
				<StatsCard
					icon={
						<Handshake className="size-4 text-muted-foreground" />
					}
					number={
						subscriptionData.subscriptionCounts?.totalTrials ?? 0
					}
					title={t("trials")}
					content={t("trialsHint")}
				/>
			</div>

			<div className="flex flex-col gap-4 lg:flex-row">
				<TotalUsersChart
					chartData={usersData.totalUserStatistics ?? []}
					lineColors={lineColors}
				/>
				<NewUsersChart
					chartData={usersData.newUserStatistics ?? []}
					lineColors={lineColors}
				/>
			</div>

			<div className="flex flex-col gap-4 lg:gap-8">
				<ActiveSubsBarChart
					chartData={subscriptionData.subscriptionStatistics ?? []}
					barColors={barColors}
				/>
			</div>
		</div>
	);
}
