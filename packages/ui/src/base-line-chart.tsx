"use client";

import { useMemo } from "react";

import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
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

const rupiah = (value: number) =>
	new Intl.NumberFormat("id-ID", {
		currency: "IDR",
		maximumFractionDigits: 0,
		style: "currency",
	}).format(value);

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
			<CardContent className="h-[360px] w-full">
				<ResponsiveContainer height="100%" width="100%">
					<LineChart data={data}>
						<CartesianGrid
							className="text-border"
							stroke="currentColor"
							strokeDasharray="4 8"
							strokeOpacity={0.8}
							vertical={false}
						/>
						<XAxis
							angle={-45}
							axisLine={{ stroke: "currentColor", strokeOpacity: 0.35 }}
							className="text-muted-foreground"
							dataKey="name"
							height={100}
							tick={{ fill: "currentColor", fontSize: 11 }}
							tickFormatter={(value: Date | string) => {
								const date =
									value instanceof Date
										? value
										: new Date(`${value}T00:00:00`);
								return Number.isNaN(date.getTime())
									? String(value)
									: format(date, "d MMM", { locale: localeId });
							}}
							tickLine={false}
							tickMargin={12}
							ticks={uniqueTicks}
						/>
						<YAxis
							allowDecimals={false}
							axisLine={false}
							className="text-muted-foreground"
							domain={[0, "dataMax + 1"]}
							tick={{ fill: "currentColor", fontSize: 11 }}
							tickFormatter={(value: number) =>
								new Intl.NumberFormat("id-ID", {
									notation: "compact",
									maximumFractionDigits: 1,
								}).format(value)
							}
							tickLine={false}
							width={64}
						/>
						<RechartsTooltip
							contentStyle={{
								backgroundColor:
									resolvedTheme === "dark"
										? "#070D16"
										: "#ffffff",
								borderRadius: "12px",
								border:
									resolvedTheme === "dark"
										? "1px solid #101b2c"
										: "1px solid #dbdbdb",
								boxShadow: "0 18px 40px -24px rgba(0,0,0,0.45)",
							}}
							formatter={(value) => rupiah(Number(value))}
							itemStyle={{ fontSize: 12 }}
						/>
						{dataEntryNames.map((entryName) => (
							<Line
								key={entryName}
								activeDot={{ r: 6, strokeWidth: 2 }}
								animationDuration={900}
								dataKey={entryName}
								dot={{
									fill: resolvedTheme === "dark" ? "#070D16" : "#ffffff",
									r: 3,
									strokeWidth: 2,
								}}
								stroke={lineColors[entryName]}
								strokeLinecap="round"
								strokeWidth={3.5}
								type={"monotone"}
							/>
						))}
					</LineChart>
				</ResponsiveContainer>
			</CardContent>
		</Card>
	);
}
