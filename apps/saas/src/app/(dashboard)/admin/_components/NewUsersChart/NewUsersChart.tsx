"use client";

import { BaseLineChart, ChartData } from "@repo/ui/base-line-chart";
import { UserStar } from "lucide-react";
import { useTranslations } from "next-intl";

export type NewUsersChartProps = {
	lineColors: Record<string, string>;
	chartData: ChartData;
};

export function NewUsersChart({ lineColors, chartData }: NewUsersChartProps) {
	const t = useTranslations("admin");
	const newUsersToday = chartData[chartData.length - 1]?.users ?? 0;

	return (
		<section className="h-full flex-1">
			<BaseLineChart
				data={chartData}
				lineColors={lineColors}
				subTitle={newUsersToday.toString()}
				title={t("newUsers")}
				tooltipInfo={t("newUsersHint")}
				icon={<UserStar className="size-4 text-muted-foreground" />}
			/>
		</section>
	);
}
