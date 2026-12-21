"use client";

import { useState } from "react";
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
import { downloadReportExcel, useReport } from "@/hooks/useFinance";
import { useBusinessProfile } from "@/hooks/useBusinessSettings";
import { useUser } from "@/hooks/useUser";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";
import { AnimatedRupiah } from "@/components/motion/AnimatedRupiah";

type Preset =
	| "today"
	| "yesterday"
	| "week"
	| "month"
	| "sixMonths"
	| "year";

const presets: Array<{ id: Preset; label: string; ownerOnly?: boolean }> = [
	{ id: "today", label: "Hari ini" },
	{ id: "yesterday", label: "Kemarin" },
	{ id: "week", label: "7 hari" },
	{ id: "month", label: "Bulan ini" },
	{ id: "sixMonths", label: "6 bulan", ownerOnly: true },
	{ id: "year", label: "Tahun ini", ownerOnly: true },
];

function shiftMonths(months: number) {
	const date = new Date();
	date.setMonth(date.getMonth() - months);
	return date;
}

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
	if (preset === "month") {
		const start = new Date(now.getFullYear(), now.getMonth(), 1);
		return { from: toDateInput(start), to: toDateInput(now) };
	}
	if (preset === "sixMonths") {
		return { from: toDateInput(shiftMonths(5)), to: toDateInput(now) };
	}
	return { from: toDateInput(new Date(now.getFullYear(), 0, 1)), to: toDateInput(now) };
}

export function LaporanPage() {
	const [range, setRange] = useState(() => presetRange("month"));
	const [preset, setPreset] = useState<Preset | null>("month");
	const { data: report, isLoading } = useReport(range.from, range.to);
	// PRD 1.B: 6-month and yearly reports are Owner-only.
	const { user } = useUser();
	const isOwner = user?.user.appRole === "OWNER";
	// PRD 1.D: exported/printed reports show the shop identity.
	const { data: profile } = useBusinessProfile();

	const rows = report ? [...report.daily].reverse() : [];

	function applyPreset(next: Preset) {
		setPreset(next);
		setRange(presetRange(next));
	}

	function exportCsv() {
		if (!report) return;
		const header = "Tanggal,Pemasukan,Pengeluaran,Saldo Bersih\n";
		const body = report.daily
			.map((r) => `${r.date},${r.income},${r.expense},${r.net}`)
			.join("\n");
		const blob = new Blob([header + body], {
			type: "text/csv;charset=utf-8;",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `laporan-${report.from}-${report.to}.csv`;
		a.click();
		URL.revokeObjectURL(url);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Laporan</h1>
				<p className="text-sm text-muted-foreground">
					Rekap pemasukan, pengeluaran, dan laba bersih per periode.
				</p>
				{profile && (
					<div className="mt-2 flex items-center gap-3 text-sm">
						{profile.logoUrl && (
							// biome-ignore lint/performance/noImgElement: data URL, not a remote asset
							<img
								src={profile.logoUrl}
								alt="Logo usaha"
								className="h-10 w-auto object-contain"
							/>
						)}
						<div>
							<p className="font-medium">{profile.businessName}</p>
							{profile.address && (
								<p className="text-muted-foreground">{profile.address}</p>
							)}
							{profile.phone && (
								<p className="text-muted-foreground">{profile.phone}</p>
							)}
						</div>
					</div>
				)}
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Periode</CardTitle>
					<CardDescription>
						Angka dihitung dari tanggal transaksi, bukan tanggal input.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					<div className="flex flex-wrap gap-2">
						{presets
							.filter((item) => !item.ownerOnly || isOwner)
							.map((item) => (
								<Button
									key={item.id}
									size="sm"
									variant={preset === item.id ? "default" : "outline"}
									onClick={() => applyPreset(item.id)}
								>
									{item.label}
								</Button>
							))}
					</div>
					<div className="flex flex-wrap items-end gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="report-from">Dari</Label>
							<Input
								id="report-from"
								type="date"
								value={range.from}
								onChange={(e) => {
									setPreset(null);
									setRange((r) => ({ ...r, from: e.target.value }));
								}}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="report-to">Sampai</Label>
							<Input
								id="report-to"
								type="date"
								value={range.to}
								onChange={(e) => {
									setPreset(null);
									setRange((r) => ({ ...r, to: e.target.value }));
								}}
							/>
						</div>
						<div className="flex flex-wrap gap-2" data-print="hide">
							<Button
								variant="outline"
								onClick={exportCsv}
								disabled={!rows.length}
							>
								Ekspor CSV
							</Button>
							<Button
								variant="outline"
								onClick={() => downloadReportExcel(range.from, range.to)}
								disabled={!rows.length}
							>
								Ekspor Excel
							</Button>
							<Button
								variant="outline"
								onClick={() => window.print()}
								disabled={!rows.length}
							>
								Cetak PDF
							</Button>
						</div>
					</div>
				</CardContent>
			</Card>

			<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
				<Summary
					label="Total Pemasukan"
					value={report?.totalIncome ?? 0}
					tone="income"
				/>
				<Summary
					label="Total Pengeluaran"
					value={report?.totalExpense ?? 0}
					tone="expense"
				/>
				<Summary label="Laba Bersih" value={report?.net ?? 0} tone="net" />
				<Summary label="Biaya Sewa" value={report?.rent ?? 0} tone="expense" />
				<Summary
					label="Biaya Gaji"
					value={report?.payroll ?? 0}
					tone="expense"
				/>
				<Summary
					label="Pesanan Belum Dibayar"
					value={report?.orders.pendingAmount ?? 0}
					tone="net"
				/>
				<Summary
					label="Pesanan Hangus"
					value={report?.orders.cancelledAmount ?? 0}
					tone="expense"
				/>
				<Summary label="Total Rugi" value={report?.loss.total ?? 0} tone="expense" />
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Per Shift</CardTitle>
						<CardDescription>Total pemasukan tiap shift.</CardDescription>
					</CardHeader>
					<CardContent>
						<table className="w-full text-sm">
							<tbody>
								<Row label="Shift Pagi" value={report?.shift.pagi ?? 0} />
								<Row label="Shift Malam" value={report?.shift.malam ?? 0} />
							</tbody>
						</table>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Cash & Transfer</CardTitle>
						<CardDescription>Arus dana per metode bayar.</CardDescription>
					</CardHeader>
					<CardContent>
						<table className="w-full text-sm">
							<tbody>
								<Row label="Cash masuk" value={report?.method.cashIn ?? 0} />
								<Row label="Cash keluar" value={report?.method.cashOut ?? 0} />
								<Row
									label="Transfer masuk"
									value={report?.method.transferIn ?? 0}
								/>
								<Row
									label="Transfer keluar"
									value={report?.method.transferOut ?? 0}
								/>
							</tbody>
						</table>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle>Pesanan</CardTitle>
						<CardDescription>
							Pesanan pelanggan pada periode ini.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<table className="w-full text-sm">
							<tbody>
								<Row
									label={`Belum dibayar (${report?.orders.pendingCount ?? 0})`}
									value={report?.orders.pendingAmount ?? 0}
								/>
								<Row
									label={`Hangus (${report?.orders.cancelledCount ?? 0})`}
									value={report?.orders.cancelledAmount ?? 0}
								/>
							</tbody>
						</table>
					</CardContent>
				</Card>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Rugi</CardTitle>
					<CardDescription>
						Otomatis {formatRupiah(report?.loss.auto ?? 0)} · Manual{" "}
						{formatRupiah(report?.loss.manual ?? 0)}. Tidak mengurangi saldo.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{report && report.loss.rows.length > 0 ? (
						<table className="w-full text-sm">
							<tbody>
								{report.loss.rows.map((row) => (
									<tr key={row.id} className="border-b last:border-0">
										<td className="py-2">{formatDate(row.date)}</td>
										<td className="py-2">{row.description}</td>
										<td className="py-2 text-xs text-muted-foreground">
											{row.source === "ORDER" ? "Otomatis" : "Manual"}
										</td>
										<td className="py-2 text-right font-medium text-rose-500">
											{formatRupiah(row.amount)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					) : (
						<p className="py-4 text-center text-sm text-muted-foreground">
							Belum ada rugi pada periode ini.
						</p>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Pengeluaran per Kategori</CardTitle>
					<CardDescription>
						Termasuk sewa otomatis dan gaji yang belum berkategori.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{report && report.categories.length > 0 ? (
						<table className="w-full text-sm">
							<tbody>
								{report.categories.map((c) => (
									<Row key={c.name} label={c.name} value={c.amount} />
								))}
							</tbody>
						</table>
					) : (
						<p className="py-4 text-center text-sm text-muted-foreground">
							Belum ada pengeluaran pada periode ini.
						</p>
					)}
				</CardContent>
			</Card>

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
												{formatRupiah(r.net)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							{isLoading
								? "Memuat laporan…"
								: "Tidak ada transaksi pada rentang ini."}
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}

function Row({ label, value }: { label: string; value: number }) {
	return (
		<tr className="border-b last:border-0">
			<td className="py-2">{label}</td>
			<td className="py-2 text-right font-medium">{formatRupiah(value)}</td>
		</tr>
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
					<AnimatedRupiah value={value} />
				</p>
			</CardContent>
		</Card>
	);
}
