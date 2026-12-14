"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Banknote, Wallet } from "lucide-react";
import { Button } from "@repo/ui/button";
import { BaseLineChart } from "@repo/ui/base-line-chart";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { Skeleton } from "@repo/ui/skeleton";
import { Reveal } from "@/components/motion/Reveal";
import { AnimatedRupiah } from "@/components/motion/AnimatedRupiah";
import { WordReveal } from "@/components/motion/WordReveal";
import { useBalances, useMovements, useReport } from "@/hooks/useFinance";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

type Preset = "today" | "yesterday" | "week" | "month";

const presets: Array<{ id: Preset; label: string }> = [
	{ id: "today", label: "Hari ini" },
	{ id: "yesterday", label: "Kemarin" },
	{ id: "week", label: "7 hari" },
	{ id: "month", label: "Bulan ini" },
];

function presetRange(preset: Preset) {
	const now = new Date();
	if (preset === "today") return { from: toDateInput(now), to: toDateInput(now) };
	if (preset === "yesterday") {
		const day = new Date(now);
		day.setDate(day.getDate() - 1);
		return { from: toDateInput(day), to: toDateInput(day) };
	}
	if (preset === "week") {
		const start = new Date(now);
		start.setDate(start.getDate() - 6);
		return { from: toDateInput(start), to: toDateInput(now) };
	}
	return {
		from: toDateInput(new Date(now.getFullYear(), now.getMonth(), 1)),
		to: toDateInput(now),
	};
}

export function DashboardPage() {
	const { data: balances, isLoading } = useBalances();
	const { data: movements } = useMovements();
	const [preset, setPreset] = useState<Preset | null>("week");
	const [range, setRange] = useState(() => presetRange("week"));
	// Totals come from the report endpoint so the business date of each
	// transaction is used instead of the row's creation time.
	const { data: report } = useReport(range.from, range.to);

	const chartData = (report?.daily ?? []).map((row) => ({
		name: row.date,
		Pemasukan: row.income,
		Pengeluaran: row.expense,
	}));

	return (
		<section className="flex flex-col gap-5">
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div className="space-y-1.5">
					<h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
						<WordReveal className="block" text="Dashboard" />
					</h1>
					<p className="text-sm text-muted-foreground">
						<WordReveal text="Ringkasan keuangan toko" />
					</p>
				</div>
				<div className="flex gap-2">
					<Button asChild size="sm">
						<Link href="/pemasukan">+ Pemasukan</Link>
					</Button>
					<Button asChild size="sm" variant="outline">
						<Link href="/pengeluaran">+ Pengeluaran</Link>
					</Button>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-6 xl:grid-cols-12">
				<Reveal className="md:col-span-6 xl:col-span-12">
					<Card>
						<CardContent className="flex flex-wrap items-end gap-3 pt-0">
							<div className="flex flex-wrap gap-2">
								{presets.map((item) => (
									<Button
										key={item.id}
										size="sm"
										variant={preset === item.id ? "default" : "outline"}
										onClick={() => {
											setPreset(item.id);
											setRange(presetRange(item.id));
										}}
									>
										{item.label}
									</Button>
								))}
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="dashboard-from">Dari</Label>
								<Input
									id="dashboard-from"
									type="date"
									value={range.from}
									onChange={(e) => {
										setPreset(null);
										setRange((r) => ({ ...r, from: e.target.value }));
									}}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="dashboard-to">Sampai</Label>
								<Input
									id="dashboard-to"
									type="date"
									value={range.to}
									onChange={(e) => {
										setPreset(null);
										setRange((r) => ({ ...r, to: e.target.value }));
									}}
								/>
							</div>
						</CardContent>
					</Card>
				</Reveal>

				<Reveal className="md:col-span-3 xl:col-span-7">
					<StatCard
						title="Saldo Cash"
						value={balances?.cash}
						icon={<Banknote className="size-5" />}
						loading={isLoading}
						testId="balance-cash"
					/>
				</Reveal>
				<Reveal className="md:col-span-3 xl:col-span-5" delay={0.05}>
					<StatCard
						title="Saldo Transfer"
						value={balances?.transfer}
						icon={<Wallet className="size-5" />}
						loading={isLoading}
						testId="balance-transfer"
					/>
				</Reveal>
				<Reveal className="md:col-span-3 xl:col-span-6" delay={0.1}>
					<StatCard
						title="Pemasukan Periode"
						value={report?.totalIncome}
						icon={<ArrowDownLeft className="size-5 text-emerald-500" />}
						loading={isLoading}
					/>
				</Reveal>
				<Reveal className="md:col-span-3 xl:col-span-6" delay={0.15}>
					<StatCard
						title="Pengeluaran Periode"
						value={report?.totalExpense}
						icon={<ArrowUpRight className="size-5 text-rose-500" />}
						loading={isLoading}
					/>
				</Reveal>

				<Reveal className="md:col-span-6 xl:col-span-8" delay={0.2}>
					<BaseLineChart
						title="Tren Pemasukan & Pengeluaran"
						subTitle={formatRupiah(report?.net)}
						data={chartData}
						lineColors={{ Pemasukan: "#10b981", Pengeluaran: "#f43f5e" }}
						tooltipInfo="Laba bersih periode terpilih"
						icon={<ArrowDownLeft className="size-4 text-muted-foreground" />}
					/>
				</Reveal>
				<Reveal className="md:col-span-6 xl:col-span-4" delay={0.25}>
					<Card className="h-full">
						<CardHeader>
							<CardTitle>Ringkasan</CardTitle>
							<CardDescription>
								{formatDate(range.from)} – {formatDate(range.to)}
							</CardDescription>
						</CardHeader>
						<CardContent className="flex flex-col gap-2 text-sm">
							<Row label="Laba bersih" value={report?.net ?? 0} />
							<Row label="Shift Pagi" value={report?.shift.pagi ?? 0} />
							<Row label="Shift Malam" value={report?.shift.malam ?? 0} />
							<Row label="Biaya sewa" value={report?.rent ?? 0} />
							<Row label="Biaya gaji" value={report?.payroll ?? 0} />
							<Row label="Cash masuk" value={report?.method.cashIn ?? 0} />
							<Row
								label="Transfer masuk"
								value={report?.method.transferIn ?? 0}
							/>
						</CardContent>
					</Card>
				</Reveal>

				<Reveal className="md:col-span-6 xl:col-span-12" delay={0.3}>
					<Card className="h-full">
						<CardHeader>
							<CardTitle>Aktivitas Saldo Terakhir</CardTitle>
							<CardDescription>
								Semua perubahan saldo tercatat di sini.
							</CardDescription>
						</CardHeader>
						<CardContent>
							{movements && movements.length > 0 ? (
								<ul className="divide-y divide-border/60">
									{movements.slice(0, 8).map((m) => (
										<li
											key={m.id}
											className="flex items-center justify-between gap-3 py-2.5 text-sm"
										>
											<div className="min-w-0">
												<p className="truncate font-medium">
													{m.description}
												</p>
												<p className="text-xs text-muted-foreground">
													{m.account?.name ?? m.type} ·{" "}
													{formatDate(m.createdAt)}
												</p>
											</div>
											<span
												className={
													m.amountIn > 0
														? "shrink-0 font-medium text-emerald-500"
														: "shrink-0 font-medium text-rose-500"
												}
											>
												{m.amountIn > 0
													? `+${formatRupiah(m.amountIn)}`
													: `-${formatRupiah(m.amountOut)}`}
											</span>
										</li>
									))}
								</ul>
							) : (
								<p className="py-6 text-center text-sm text-muted-foreground">
									Belum ada aktivitas saldo.
								</p>
							)}
						</CardContent>
					</Card>
				</Reveal>
			</div>
		</section>
	);
}

function Row({ label, value }: { label: string; value: number }) {
	return (
		<div className="flex items-center justify-between gap-3">
			<span className="text-muted-foreground">{label}</span>
			<AnimatedRupiah className="font-medium" value={value} />
		</div>
	);
}

function StatCard({
	title,
	value,
	icon,
	loading,
	testId,
}: {
	title: string;
	value?: number;
	icon: React.ReactNode;
	loading?: boolean;
	testId?: string;
}) {
	return (
		<Card className="h-full">
			<CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
				<CardDescription>{title}</CardDescription>
				<span className="grid size-9 place-items-center rounded-full border border-border/60 bg-background/40">
					{icon}
				</span>
			</CardHeader>
			<CardContent className="mt-auto">
				{loading ? (
					<Skeleton className="h-9 w-32" />
				) : (
					<p
						className={
							value !== undefined && value < 0
								? "text-3xl font-semibold tracking-tight text-rose-500"
								: "text-3xl font-semibold tracking-tight"
						}
					>
						<AnimatedRupiah testId={testId} value={value} />
					</p>
				)}
			</CardContent>
		</Card>
	);
}
