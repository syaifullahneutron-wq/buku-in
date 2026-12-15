"use client";

import { Button } from "@repo/ui/button";
import { useBusinessProfile } from "@/hooks/useBusinessSettings";
import { usePayrollPeriod } from "@/hooks/usePayroll";
import { formatDate, formatRupiah } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
	DRAFT: "Draft",
	PENDING_PAYMENT: "Menunggu Pembayaran",
	PAID: "Lunas",
};

/** PRD 3.J: one printable slip per employee; "Cetak PDF" uses the browser dialog. */
export function PayrollSlipPage({ periodId }: { periodId: string }) {
	const { data: period, isLoading } = usePayrollPeriod(periodId || undefined);
	const { data: profile } = useBusinessProfile();

	if (!periodId) {
		return (
			<p className="text-sm text-muted-foreground">
				Pilih periode penggajian terlebih dahulu.
			</p>
		);
	}
	if (isLoading) {
		return <p className="text-sm text-muted-foreground">Memuat…</p>;
	}
	if (!period) {
		return (
			<p className="text-sm text-muted-foreground">
				Periode penggajian tidak ditemukan.
			</p>
		);
	}

	const bonuses = (item: (typeof period.items)[number]) => [
		{ label: "Bonus ketepatan waktu", value: item.bonusOnTime },
		{ label: "Bonus target shift", value: item.bonusTarget },
		{ label: "Bonus proyek", value: item.bonusProject },
		{ label: "Bonus lembur", value: item.bonusOvertime },
	];
	const deductions = (item: (typeof period.items)[number]) => [
		{ label: "Potongan keterlambatan", value: item.deductLate },
		{ label: "Potongan kehadiran lain", value: item.deductOther },
	];

	return (
		<section className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2" data-print="hide">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Slip Gaji</h1>
					<p className="text-sm text-muted-foreground">
						{formatDate(period.startDate)} - {formatDate(period.endDate)}
					</p>
				</div>
				<Button onClick={() => window.print()}>Cetak / Simpan PDF</Button>
			</div>

			{period.items.map((item, index) => (
				<div
					key={item.id}
					className={`rounded-md border p-6 ${
						index < period.items.length - 1 ? "break-after-page" : ""
					}`}
				>
					<div className="flex items-center gap-3 border-b pb-3">
						{profile?.logoUrl && (
							// biome-ignore lint/performance/noImgElement: data URL, not a remote asset
							<img
								src={profile.logoUrl}
								alt="Logo usaha"
								className="h-10 w-auto object-contain"
							/>
						)}
						<div>
							<p className="text-lg font-semibold">
								{profile?.businessName ?? "Slip Gaji"}
							</p>
							{profile?.address && (
								<p className="text-xs text-muted-foreground">
									{profile.address}
								</p>
							)}
							{profile?.phone && (
								<p className="text-xs text-muted-foreground">{profile.phone}</p>
							)}
						</div>
					</div>

					<div className="grid gap-1 py-3 text-sm sm:grid-cols-2">
						<p>
							<span className="text-muted-foreground">Karyawan: </span>
							{item.employee?.fullName ?? "-"}
						</p>
						{/* PRD 3.C: flagged instead of silently paid as if fully absent. */}
						{item.attendanceMissing && (
							<p className="text-destructive">Data Absensi Tidak Ditemukan</p>
						)}
						<p>
							<span className="text-muted-foreground">Periode: </span>
							{formatDate(period.startDate)} - {formatDate(period.endDate)}
						</p>
						<p>
							<span className="text-muted-foreground">Status: </span>
							{STATUS_LABEL[period.status] ?? period.status}
						</p>
						{period.paidAt && (
							<p>
								<span className="text-muted-foreground">Dibayar: </span>
								{formatDate(period.paidAt)}
								{period.paymentMethod
									? ` (${period.paymentMethod === "CASH" ? "Cash" : "Transfer"})`
									: ""}
							</p>
						)}
					</div>

					<table className="w-full text-sm">
						<tbody>
							<tr>
								<td className="py-0.5">Gaji pokok</td>
								<td className="py-0.5 text-right">{formatRupiah(item.baseSalary)}</td>
							</tr>
							{bonuses(item).map((row) => (
								<tr key={row.label}>
									<td className="py-0.5">{row.label}</td>
									<td className="py-0.5 text-right">{formatRupiah(row.value)}</td>
								</tr>
							))}
							{item.projectNote && (
								<tr>
									<td className="py-0.5 text-muted-foreground">Keterangan proyek</td>
									<td className="py-0.5 text-right text-muted-foreground">
										{item.projectNote}
									</td>
								</tr>
							)}
							{deductions(item).map((row) => (
								<tr key={row.label}>
									<td className="py-0.5">{row.label}</td>
									<td className="py-0.5 text-right">-{formatRupiah(row.value)}</td>
								</tr>
							))}
							<tr className="border-t">
								<td className="pt-2 font-semibold">Gaji bersih</td>
								<td className="pt-2 text-right font-semibold">
									{formatRupiah(item.netSalary)}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			))}
		</section>
	);
}