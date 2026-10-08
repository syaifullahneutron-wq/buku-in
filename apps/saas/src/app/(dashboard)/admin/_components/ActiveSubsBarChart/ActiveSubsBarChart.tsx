"use client";

import { BaseBarChart } from "@repo/ui/base-bar-chart";
import { ChartData } from "@repo/ui/base-line-chart";
import { useTranslations } from "next-intl";

type ActiveSubsBarChartProps = {
	barColors: Record<string, string>;
	chartData: ChartData;
};

export function ActiveSubsBarChart({
	chartData,
	barColors,
}: ActiveSubsBarChartProps) {
	const t = useTranslations("admin");
	return (
		<section className="h-full flex-1">
			<BaseBarChart
				data={chartData}
				barColors={barColors}
				title={t("activeSubs")}
				tooltipInfo={t("activeSubsHint")}
			/>
		</section>
	);
}
