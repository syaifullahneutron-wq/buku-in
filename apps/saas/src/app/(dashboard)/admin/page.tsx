import type { Metadata } from "next";
import { AdminPage } from "./_components/AdminPage/AdminPage";
import { handle, serverApi } from "@/lib/api.server";
import { subtractDays } from "@repo/shared/date";
import type { UsersStatisticsData } from "./_hooks/useUsersStatistics";
import type { SubscriptionStatisticsData } from "./_hooks/useSubscriptionStatistics";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: t("adminOverview"),
		description: t("adminOverview"),
	};
}

export default async function page() {
	pageLogging({
		component: "AdminPage",
	});

	const from = subtractDays(7);
	const to = new Date();
	const api = await serverApi();

	const [initialUsersStatistics, initialSubscriptionStatistics] =
		await Promise.all([
			handle<UsersStatisticsData>(api.admin.statistics.users.$get({
				query: {
					from: from.toISOString(),
					to: to.toISOString(),
				},
			})),
			handle<SubscriptionStatisticsData>(api.admin.statistics.subscriptions.$get()),
		]);

	return (
		<AdminPage
			initialUsersStatistics={initialUsersStatistics}
			initialSubscriptionStatistics={initialSubscriptionStatistics}
		/>
	);
}
