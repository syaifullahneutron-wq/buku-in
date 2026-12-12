"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
	ArrowDownLeft,
	ArrowUpRight,
	Banknote,
	Wallet,
} from "lucide-react";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Skeleton } from "@repo/ui/skeleton";
import { PaymentSuccessDialog } from "@/components/dashboard/PaymentSuccessDialog/PaymentSuccessDialog";
import { useBalances, useMovements } from "@/hooks/useFinance";
import { useUser } from "@/hooks/useUser";
import { formatDate, formatRupiah } from "@/lib/format";

type DashboardPageProps = {
	searchParams?: {
		billing?: string;
	};
};

export function DashboardPage({ searchParams }: DashboardPageProps) {
	const { data: balances, isLoading } = useBalances();
	const { data: movements } = useMovements();
	const { user } = useUser();
	const isOwner = user?.user.appRole === "OWNER";

	const today = useMemo(() => {
		const day = new Date().toDateString();
		const todays = (movements ?? []).filter(
			(m) => new Date(m.createdAt).toDateString() === day,
		);
		return {
			income: todays.reduce((s, m) => s + m.amountIn, 0),
			expense: todays.reduce((s, m) => s + m.amountOut, 0),
		};
	}, [movements]);

	return (
		<section className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">
						Dashboard
					</h1>
					<p className="text-sm text-muted-foreground">
						Ringkasan keuangan toko hari ini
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

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard
					title="Saldo Cash"
					value={balances?.cash}
					icon={<Banknote className="size-5" />}
					loading={isLoading}
					testId="balance-cash"
				/>
				<StatCard
					title="Saldo Transfer"
					value={balances?.transfer}
					icon={<Wallet className="size-5" />}
					loading={isLoading}
					testId="balance-transfer"
				/>
				<StatCard
					title="Pemasukan Hari Ini"
					value={today.income}
					icon={<ArrowDownLeft className="size-5 text-emerald-500" />}
					loading={isLoading}
				/>
				<StatCard
					title="Pengeluaran Hari Ini"
					value={today.expense}
					icon={<ArrowUpRight className="size-5 text-rose-500" />}
					loading={isLoading}
				/>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Aktivitas Saldo Terakhir</CardTitle>
					<CardDescription>
						{isOwner
							? "Semua perubahan saldo tercatat di sini."
							: "Pemasukan dan pengeluaran toko."}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{movements && movements.length > 0 ? (
						<ul className="divide-y">
							{movements.slice(0, 8).map((m) => (
								<li
									key={m.id}
									className="flex items-center justify-between gap-3 py-2 text-sm"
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

			<PaymentSuccessDialog billing={searchParams?.billing} />
		</section>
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
		<Card>
			<CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
				<CardDescription>{title}</CardDescription>
				{icon}
			</CardHeader>
			<CardContent>
				{loading ? (
					<Skeleton className="h-8 w-32" />
				) : (
					<p
						data-testid={testId}
						className={
							value !== undefined && value < 0
								? "text-2xl font-semibold tracking-tight text-rose-500"
								: "text-2xl font-semibold tracking-tight"
						}
					>
						{formatRupiah(value)}
					</p>
				)}
			</CardContent>
		</Card>
	);
}
