"use client";

import { useState } from "react";
import { Badge } from "@repo/ui/badge";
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
import { NativeSelect, NativeSelectOption } from "@repo/ui/native-select";
import { toast } from "sonner";
import {
	useCreatePayrollPeriod,
	usePayPayrollPeriod,
	usePayrollPeriods,
	useSubmitPayrollPeriod,
} from "@/hooks/usePayroll";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
	DRAFT: "Draft",
	PENDING_PAYMENT: "Menunggu Pembayaran",
	PAID: "Sudah Dibayar",
};

export function PenggajianPage() {
	const { user, isLoading } = useUser();
	const isOwner = user?.user.appRole === "OWNER";
	const hydrated = useHydrated();
	const { data: periods } = usePayrollPeriods();
	const createPeriod = useCreatePayrollPeriod();
	const payPeriod = usePayPayrollPeriod();
	const submitPeriod = useSubmitPayrollPeriod();

	const [startDate, setStartDate] = useState(toDateInput(new Date()));
	const [endDate, setEndDate] = useState(toDateInput(new Date()));
	const [method, setMethod] = useState<"CASH" | "TRANSFER">("CASH");

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		try {
			await createPeriod.mutateAsync({
				startDate: new Date(startDate),
				endDate: new Date(endDate),
			});
			toast.success("Periode penggajian dibuat");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function submitForPayment(periodId: string) {
		try {
			await submitPeriod.mutateAsync(periodId);
			toast.success("Periode diajukan untuk pembayaran");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal mengajukan");
		}
	}

	async function pay(periodId: string) {
		try {
			const result = await payPeriod.mutateAsync({ id: periodId, method });
			toast.success("Gaji dibayarkan");
			if (result?.negative) toast.warning("Saldo menjadi negatif");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal membayar");
		}
	}

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Penggajian</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Penggajian</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Penggajian</h1>
				<p className="text-sm text-muted-foreground">
					Hitung gaji karyawan aktif lalu bayarkan dari saldo toko.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Buat Periode Gaji</CardTitle>
					<CardDescription>
						Gaji pokok karyawan aktif otomatis masuk sebagai draft.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={submit} className="flex flex-wrap items-end gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="payroll-start-date">Mulai</Label>
							<Input
								id="payroll-start-date"
								type="date"
								value={startDate}
								onChange={(e) => setStartDate(e.target.value)}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="payroll-end-date">Selesai</Label>
							<Input
								id="payroll-end-date"
								type="date"
								value={endDate}
								onChange={(e) => setEndDate(e.target.value)}
							/>
						</div>
						<Button type="submit" disabled={createPeriod.isPending}>
							{createPeriod.isPending ? "Menyimpan..." : "Buat Periode"}
						</Button>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Riwayat Penggajian</CardTitle>
					<CardDescription>
						{periods?.length ?? 0} periode.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					{periods && periods.length > 0 ? (
						periods.map((period) => (
							<div key={period.id} className="rounded-md border p-3">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div>
										<p className="text-sm font-medium">
											{formatDate(period.startDate)} -{" "}
											{formatDate(period.endDate)}
										</p>
										<p className="text-xs text-muted-foreground">
											{period.items?.length ?? 0} karyawan ·{" "}
											{formatRupiah(period.totalNet)}
										</p>
									</div>
									<div className="flex items-center gap-2">
										<Badge
											variant={
												period.status === "PAID" ? "default" : "secondary"
											}
										>
											{STATUS_LABEL[period.status] ?? period.status}
										</Badge>
										{period.status === "DRAFT" && (
											<Button
												size="sm"
												disabled={
													submitPeriod.isPending || period.totalNet <= 0
												}
												onClick={() => submitForPayment(period.id)}
											>
												Ajukan
											</Button>
										)}
										{period.status === "PENDING_PAYMENT" && (
											<>
												<NativeSelect
													size="sm"
													value={method}
													onChange={(e) =>
														setMethod(
															e.target.value as "CASH" | "TRANSFER",
														)
													}
												>
													<NativeSelectOption value="CASH">
														Cash
													</NativeSelectOption>
													<NativeSelectOption value="TRANSFER">
														Transfer
													</NativeSelectOption>
												</NativeSelect>
												<Button
													size="sm"
													disabled={
														payPeriod.isPending || period.totalNet <= 0
													}
													onClick={() => pay(period.id)}
												>
													Bayar
												</Button>
											</>
										)}
									</div>
								</div>
								{period.items?.length > 0 && (
									<ul className="mt-2 divide-y text-xs">
										{period.items.map((item) => (
											<li
												key={item.id}
												className="flex justify-between py-1"
											>
												<span>{item.employee?.fullName ?? "-"}</span>
												<span className="text-muted-foreground">
													{formatRupiah(item.netSalary)}
												</span>
											</li>
										))}
									</ul>
								)}
							</div>
						))
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Belum ada periode penggajian.
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
