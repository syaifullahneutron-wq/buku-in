"use client";

import { useMemo } from "react";

import { format } from "date-fns";
import { useTheme } from "next-themes";
import {
	CartesianGrid,
	Line,
	LineChart,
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

export type ChartData = (Record<string, number | string> & { name: string })[];

type BaseLineChart = {
	title: string;
	subTitle?: string;
	data: ChartData;
	lineColors: Record<string, string>;
	tooltipInfo: string;
	icon: React.ReactNode;
};

export function BaseLineChart({
	title,
	subTitle,
	data,
	lineColors,
	tooltipInfo,
	icon,
}: BaseLineChart) {
	const { resolvedTheme } = useTheme();
	const dataEntryNames = useMemo(() => {
		if (data.length === 0) return [];
		return Object.keys(data[0]).filter((key) => key !== "name");
	}, [data]);

	const uniqueTicks = useMemo(() => {
		if (data.length === 0) return [];

		const indices = [
			0,
			Math.floor(data.length / 4),
			Math.floor(data.length / 2),
			Math.floor((3 * data.length) / 4),
			data.length - 1,
		];

		// Get unique indices and filter out invalid ones
		const uniqueIndices = Array.from(
			new Set(indices.filter((idx) => idx >= 0 && idx < data.length))
		);

		// Map to names and filter out duplicates
		const tickNames = uniqueIndices
			.map((idx) => data[idx]?.name)
			.filter(
				(name, index, self) =>
					name != null && self.indexOf(name) === index
			);

		return tickNames;
	}, [data]);

	return (
		<Card className="h-full">
			<CardHeader>
				<section className="flex flex-row justify-between">
					<CardTitle>{title}</CardTitle>
					<Tooltip>
						<TooltipTrigger asChild>{icon}</TooltipTrigger>
						<TooltipContent>{tooltipInfo}</TooltipContent>
					</Tooltip>
				</section>
				{subTitle && (
					<h2 className="text-4xl font-semibold">{subTitle}</h2>
				)}
			</CardHeader>
			<CardContent className="h-[500px] w-full">
				<ResponsiveContainer height="100%" width="100%">
					<LineChart data={data}>
						<CartesianGrid strokeDasharray="3 3" vertical={false} />
						<XAxis
							angle={-45}
							className="text-xs"
							dataKey="name"
							height={100}
							tick={{ textAnchor: "end" }}
							tickFormatter={(value: Date | string) =>
								value instanceof Date
									? format(value, "MMM do, yyyy")
									: String(value)
							}
							tickMargin={12}
							ticks={uniqueTicks}
						/>
						<YAxis
							allowDecimals={false}
							className="text-xs"
							domain={[0, "dataMax + 1"]}
						/>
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
						/>
						{dataEntryNames.map((entryName) => (
							<Line
								key={entryName}
								dataKey={entryName}
								dot={false}
								stroke={lineColors[entryName]}
								strokeWidth={3}
								type={"monotone"}
							/>
						))}
					</LineChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
