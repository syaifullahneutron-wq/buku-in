"use client";

import { useMemo } from "react";

import { HelpCircle } from "lucide-react";
import { useTheme } from "next-themes";
import {
	Bar,
	BarChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip as RechartsTooltip,
	XAxis,
	YAxis,
} from "recharts";

import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import {
	Tooltip,
	TooltipTrigger,
	TooltipContent,
} from "@repo/ui/tooltip";

type ChartData = (Record<string, number | string> & { name: string })[];

type BaseBarChart = {
	title: string;
	subTitle?: string;
	data: ChartData;
	barColors: Record<string, string>;
	tooltipInfo: string;
};

export function BaseBarChart({
	title,
	subTitle,
	data,
	barColors,
	tooltipInfo,
}: BaseBarChart) {
	const { resolvedTheme } = useTheme();
	const dataEntryNames = useMemo(() => {
		if (data.length === 0) return [];
		return Object.keys(data[0]).filter((key) => key !== "name");
	}, [data]);

	return (
		<Card className="h-full">
			<CardHeader>
				<section className="flex flex-row justify-between">
					<CardTitle>{title}</CardTitle>
					<Tooltip>
						<TooltipTrigger asChild>
							<HelpCircle className="size-4 text-muted-foreground" />
						</TooltipTrigger>
						<TooltipContent>{tooltipInfo}</TooltipContent>
					</Tooltip>
				</section>
				{subTitle && (
					<h2 className="text-4xl font-semibold">{subTitle}</h2>
				)}
			</CardHeader>
			<CardContent className="h-[500px] w-full">
				<ResponsiveContainer height="100%" width="100%">
					<BarChart data={data}>
						<CartesianGrid strokeDasharray="3 3" vertical={false} />
						<XAxis dataKey="name" tickMargin={12} />
						<YAxis allowDecimals={false} />
						<RechartsTooltip
							contentStyle={{
								backgroundColor:
									resolvedTheme === "dark"
										? "#070D16"
										: "#ffffff",
								borderRadius: "8px",
								border:
									resolvedTheme === "dark"
										? "1px solid #101b2c"
										: "1px solid #dbdbdb",
							}}
							cursor={{
								fill:
									resolvedTheme === "dark"
										? "#0f1a2b"
										: "#ece8e8",
							}}
						/>
						{dataEntryNames.map((entryName) => (
							<Bar
								key={entryName}
								dataKey={entryName}
								fill={barColors[entryName]}
								stackId="a"
							/>
						))}
					</BarChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
