"use client";

import { BaseLineChart, ChartData } from "@repo/ui/base-line-chart";
import { Users } from "lucide-react";
import { useTranslations } from "next-intl";

type TotalUsersChartProps = {
	lineColors: Record<string, string>;
	chartData: ChartData;
};

export function TotalUsersChart({
	lineColors,
	chartData,
}: TotalUsersChartProps) {
	const t = useTranslations("admin");
	const totalUsers = chartData[chartData.length - 1]?.users ?? 0;

	return (
		<section className="h-full flex-1">
			<BaseLineChart
				data={chartData}
				lineColors={lineColors}
				subTitle={totalUsers.toString()}
				title={t("totalUsers")}
				tooltipInfo={t("totalUsersHint")}
				icon={<Users className="size-4 text-muted-foreground" />}
			/>
		</section>
	);
}
