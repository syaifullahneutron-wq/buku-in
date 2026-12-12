"use client";

import { useMemo, useState } from "react";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { useMovements } from "@/hooks/useFinance";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

export function LaporanPage() {
	const firstOfMonth = new Date();
	firstOfMonth.setDate(1);

	const [from, setFrom] = useState(toDateInput(firstOfMonth));
	const [to, setTo] = useState(toDateInput(new Date()));
	const { data: movements } = useMovements();

	const rows = useMemo(() => {
		const start = new Date(from).getTime();
		const end = new Date(to).getTime() + 86_400_000;
		const inRange = (movements ?? []).filter((m) => {
			const t = new Date(m.createdAt).getTime();
			return t >= start && t < end;
		});

		const byDay = new Map<
			string,
			{ date: string; income: number; expense: number }
		>();
		for (const m of inRange) {
			const key = new Date(m.createdAt).toISOString().slice(0, 10);
			const row = byDay.get(key) ?? { date: key, income: 0, expense: 0 };
			row.income += m.amountIn;
			row.expense += m.amountOut;
			byDay.set(key, row);
		}
		return Array.from(byDay.values()).sort((a, b) =>
			a.date < b.date ? 1 : -1,
		);
	}, [movements, from, to]);

	const totals = rows.reduce(
		(acc, r) => ({
			income: acc.income + r.income,
			expense: acc.expense + r.expense,
		}),
		{ income: 0, expense: 0 },
	);

	function exportCsv() {
		const header = "Tanggal,Pemasukan,Pengeluaran,Saldo Bersih\n";
		const body = rows
			.map(
				(r) =>
					`${r.date},${r.income},${r.expense},${r.income - r.expense}`,
			)
			.join("\n");
		const blob = new Blob([header + body], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `laporan-${from}-${to}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Laporan</h1>
				<p className="text-sm text-muted-foreground">
					Rekap pemasukan dan pengeluaran per hari.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Rentang Tanggal</CardTitle>
				</CardHeader>
				<CardContent className="flex flex-wrap items-end gap-3">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="report-from">Dari</Label>
						<Input
							id="report-from"
							type="date"
							value={from}
							onChange={(e) => setFrom(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="report-to">Sampai</Label>
						<Input
							id="report-to"
							type="date"
							value={to}
							onChange={(e) => setTo(e.target.value)}
						/>
					</div>
					<Button variant="outline" onClick={exportCsv} disabled={!rows.length}>
						Ekspor CSV
					</Button>
				</CardContent>
			</Card>

			<div className="grid gap-4 sm:grid-cols-3">
				<Summary label="Total Pemasukan" value={totals.income} tone="income" />
				<Summary label="Total Pengeluaran" value={totals.expense} tone="expense" />
				<Summary
					label="Saldo Bersih"
					value={totals.income - totals.expense}
					tone="net"
				/>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Rincian Harian</CardTitle>
					<CardDescription>Urut dari tanggal terbaru.</CardDescription>
				</CardHeader>
				<CardContent>
					{rows.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-muted-foreground">
										<th className="py-2 font-medium">Tanggal</th>
										<th className="py-2 text-right font-medium">Pemasukan</th>
										<th className="py-2 text-right font-medium">
											Pengeluaran
										</th>
										<th className="py-2 text-right font-medium">Bersih</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((r) => (
										<tr key={r.date} className="border-b last:border-0">
											<td className="py-2">{formatDate(r.date)}</td>
											<td className="py-2 text-right text-emerald-500">
												{formatRupiah(r.income)}
											</td>
											<td className="py-2 text-right text-rose-500">
												{formatRupiah(r.expense)}
											</td>
											<td className="py-2 text-right font-medium">
												{formatRupiah(r.income - r.expense)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Tidak ada transaksi pada rentang ini.
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}

function Summary({
	label,
	value,
	tone,
}: {
	label: string;
	value: number;
	tone: "income" | "expense" | "net";
}) {
	const color =
		tone === "income"
			? "text-emerald-500"
			: tone === "expense"
				? "text-rose-500"
				: value < 0
					? "text-rose-500"
					: "text-foreground";
	return (
		<Card>
			<CardHeader className="pb-2">
				<CardDescription>{label}</CardDescription>
			</CardHeader>
			<CardContent>
				<p className={`text-2xl font-semibold tracking-tight ${color}`}>
					{formatRupiah(value)}
				</p>
			</CardContent>
		</Card>
	);
}
