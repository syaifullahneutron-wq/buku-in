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
import {
	NativeSelect,
	NativeSelectOption,
} from "@repo/ui/native-select";
import { toast } from "sonner";
import {
	useCategories,
	useCreateIncome,
	useCreateShiftRecap,
	useMovements,
	useOrders,
} from "@/hooks/useFinance";
import { TransactionActions } from "@/components/finance/TransactionActions/TransactionActions";
import { TransactionConfirmDialog } from "@/components/finance/TransactionConfirmDialog/TransactionConfirmDialog";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

type Tab = "tambahan" | "rekap";

// 2MB cap keeps the data URL small enough for the text column.
const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

export function PemasukanPage() {
	const [tab, setTab] = useState<Tab>("tambahan");
	const [date, setDate] = useState(toDateInput(new Date()));
	const [categoryId, setCategoryId] = useState("");
	const [description, setDescription] = useState("");
	const [amount, setAmount] = useState("");
	const [method, setMethod] = useState<"CASH" | "TRANSFER">("CASH");
	const [attachmentUrl, setAttachmentUrl] = useState<string | undefined>();

	const [shift, setShift] = useState<"PAGI" | "MALAM">("PAGI");
	const [cashIncome, setCashIncome] = useState("");
	const [transferIncome, setTransferIncome] = useState("");
	const [orderRows, setOrderRows] = useState<
		Array<{ description: string; amount: string }>
	>([]);
	// PRD 2.H: submit opens a confirmation pop-up, saving only after approval.
	const [confirmTab, setConfirmTab] = useState<Tab | null>(null);

	const { data: categories } = useCategories();
	const { data: movements } = useMovements();
	const { data: pendingOrders } = useOrders("PENDING");
	const createIncome = useCreateIncome();
	const createRecap = useCreateShiftRecap();

	const incomes = (movements ?? []).filter((m) => m.type === "INCOME");
	const existingOrders = (pendingOrders ?? []).filter(
		(order) => order.date.slice(0, 10) === date && order.shift === shift,
	);
	const recapOrders = orderRows
		.filter((row) => row.description.trim() && Number(row.amount) > 0)
		.map((row) => ({
			description: row.description.trim(),
			amount: Number(row.amount),
		}));
	const recapOrdersTotal = recapOrders.reduce((sum, row) => sum + row.amount, 0);

	function addOrderRow() {
		setOrderRows((rows) => [...rows, { description: "", amount: "" }]);
	}

	function updateOrderRow(
		index: number,
		patch: Partial<{ description: string; amount: string }>,
	) {
		setOrderRows((rows) =>
			rows.map((row, i) => (i === index ? { ...row, ...patch } : row)),
		);
	}

	function removeOrderRow(index: number) {
		setOrderRows((rows) => rows.filter((_, i) => i !== index));
	}

	// PRD 2.I: optional receipt photo, same limits as the expense form.
	function onFile(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;
		if (!file.type.startsWith("image/")) {
			toast.error("Lampiran hanya menerima format gambar");
			e.target.value = "";
			return;
		}
		if (file.size > MAX_ATTACHMENT_BYTES) {
			toast.error("Ukuran gambar maksimal 2MB");
			e.target.value = "";
			return;
		}
		const reader = new FileReader();
		reader.onload = () => setAttachmentUrl(reader.result as string);
		reader.readAsDataURL(file);
	}

	function submitIncome(e: React.FormEvent) {
		e.preventDefault();
		const value = Number(amount);
		if (!value || value <= 0) {
			toast.error("Nominal harus lebih dari 0");
			return;
		}
		setConfirmTab("tambahan");
	}

	async function saveIncome() {
		const value = Number(amount);
		try {
			await createIncome.mutateAsync({
				date: new Date(date),
				categoryId: categoryId || undefined,
				description: description || undefined,
				amount: value,
				method,
				attachmentUrl,
			});
			toast.success("Pemasukan tercatat");
			setAmount("");
			setDescription("");
			setAttachmentUrl(undefined);
			setConfirmTab(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	function submitRecap(e: React.FormEvent) {
		e.preventDefault();
		for (const row of orderRows) {
			if (!row.description.trim() && !row.amount.trim()) continue;
			if (!row.description.trim()) {
				toast.error("Keterangan pesanan wajib diisi");
				return;
			}
			if (!Number(row.amount) || Number(row.amount) <= 0) {
				toast.error("Nominal pesanan harus lebih dari 0");
				return;
			}
		}
		setConfirmTab("rekap");
	}

	async function saveRecap() {
		try {
			const result = await createRecap.mutateAsync({
				date: new Date(date),
				shift,
				cashIncome: Number(cashIncome) || 0,
				transferIncome: Number(transferIncome) || 0,
				...(recapOrders.length > 0 ? { orders: recapOrders } : {}),
			});
			toast.success(
				result.recapCreated
					? "Rekap shift disimpan"
					: "Pesanan disimpan; rekap shift sudah ada",
			);
			setCashIncome("");
			setTransferIncome("");
			setOrderRows([]);
			setConfirmTab(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	const incomeCategoryName =
		categories?.income.find((c) => c.id === categoryId)?.name ??
		"Tanpa kategori";

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Pemasukan</h1>
				<p className="text-sm text-muted-foreground">
					Catat pemasukan tambahan atau rekap omzet per shift.
				</p>
			</div>

			<div className="flex gap-2">
				<Button
					size="sm"
					variant={tab === "tambahan" ? "default" : "outline"}
					onClick={() => setTab("tambahan")}
				>
					Pemasukan Tambahan
				</Button>
				<Button
					size="sm"
					variant={tab === "rekap" ? "default" : "outline"}
					onClick={() => setTab("rekap")}
				>
					Rekap Shift
				</Button>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>
							{tab === "tambahan"
								? "Pemasukan Tambahan"
								: "Rekap Omzet Shift"}
						</CardTitle>
						<CardDescription>
							{tab === "tambahan"
								? "Di luar omzet shift, misalnya tips atau penjualan barang."
								: "Total omzet cash dan transfer pada satu shift."}
						</CardDescription>
					</CardHeader>
					<CardContent>
						{tab === "tambahan" ? (
							<form onSubmit={submitIncome} className="flex flex-col gap-3">
								<div className="grid gap-3 sm:grid-cols-2">
									<div className="flex flex-col gap-1.5">
										<Label htmlFor="income-date">Tanggal</Label>
										<Input
											id="income-date"
											type="date"
											value={date}
											onChange={(e) => setDate(e.target.value)}
										/>
									</div>
									<div className="flex flex-col gap-1.5">
										<Label htmlFor="income-method">Metode</Label>
										<NativeSelect
											id="income-method"
											className="w-full"
											value={method}
											onChange={(e) =>
												setMethod(e.target.value as "CASH" | "TRANSFER")
											}
										>
											<NativeSelectOption value="CASH">
												Cash
											</NativeSelectOption>
											<NativeSelectOption value="TRANSFER">
												Transfer
											</NativeSelectOption>
										</NativeSelect>
									</div>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="income-category">Kategori</Label>
									<NativeSelect
										id="income-category"
										className="w-full"
										value={categoryId}
										onChange={(e) => setCategoryId(e.target.value)}
									>
										<NativeSelectOption value="">
											Tanpa kategori
										</NativeSelectOption>
										{(categories?.income ?? []).filter((c) => c.isActive).map((c) => (
											<NativeSelectOption key={c.id} value={c.id}>
												{c.name}
											</NativeSelectOption>
										))}
									</NativeSelect>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="income-description">Keterangan</Label>
									<Input
										id="income-description"
										placeholder="Contoh: penjualan ATK"
										value={description}
										onChange={(e) => setDescription(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="income-amount">Nominal (Rp)</Label>
									<Input
										id="income-amount"
										type="number"
										min={0}
										inputMode="numeric"
										placeholder="0"
										value={amount}
										onChange={(e) => setAmount(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="income-attachment">
										Lampiran (gambar, maks 2MB)
									</Label>
									<Input
										id="income-attachment"
										type="file"
										accept="image/png,image/jpeg"
										onChange={onFile}
										className="file:text-foreground"
									/>
								</div>
								<Button type="submit" disabled={createIncome.isPending}>
									{createIncome.isPending ? "Menyimpan..." : "Simpan Pemasukan"}
								</Button>
							</form>
						) : (
							<form onSubmit={submitRecap} className="flex flex-col gap-3">
								<div className="grid gap-3 sm:grid-cols-2">
									<div className="flex flex-col gap-1.5">
										<Label htmlFor="recap-date">Tanggal</Label>
										<Input
											id="recap-date"
											type="date"
											value={date}
											onChange={(e) => setDate(e.target.value)}
										/>
									</div>
									<div className="flex flex-col gap-1.5">
										<Label htmlFor="recap-shift">Shift</Label>
										<NativeSelect
											id="recap-shift"
											className="w-full"
											value={shift}
											onChange={(e) =>
												setShift(e.target.value as "PAGI" | "MALAM")
											}
										>
											<NativeSelectOption value="PAGI">
												Pagi
											</NativeSelectOption>
											<NativeSelectOption value="MALAM">
												Malam
											</NativeSelectOption>
										</NativeSelect>
									</div>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="recap-cash">Omzet Cash (Rp)</Label>
									<Input
										id="recap-cash"
										type="number"
										min={0}
										inputMode="numeric"
										value={cashIncome}
										onChange={(e) => setCashIncome(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="recap-transfer">Omzet Transfer (Rp)</Label>
									<Input
										id="recap-transfer"
										type="number"
										min={0}
										inputMode="numeric"
										value={transferIncome}
										onChange={(e) => setTransferIncome(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-2 rounded-md border p-3">
									<div className="flex items-start justify-between gap-2">
										<div>
											<Label>Pesanan Belum Dibayar</Label>
											<p className="text-xs text-muted-foreground">
												Tidak dihitung ke omzet. ACC di menu Pesanan.
											</p>
										</div>
										<Button
											type="button"
											size="sm"
											variant="outline"
											onClick={addOrderRow}
										>
											+ Tambah pesanan
										</Button>
									</div>
									{orderRows.map((row, index) => (
										<div
											key={index}
											className="grid gap-2 sm:grid-cols-[1fr_140px_auto]"
										>
											<Input
												placeholder="Keterangan pesanan"
												value={row.description}
												onChange={(e) =>
													updateOrderRow(index, {
														description: e.target.value,
													})
												}
											/>
											<Input
												type="number"
												min={1}
												inputMode="numeric"
												placeholder="Nominal"
												value={row.amount}
												onChange={(e) =>
													updateOrderRow(index, { amount: e.target.value })
												}
											/>
											<Button
												type="button"
												size="sm"
												variant="ghost"
												onClick={() => removeOrderRow(index)}
											>
												Hapus
											</Button>
										</div>
									))}
									{existingOrders.length > 0 && (
										<div className="border-t pt-2 text-xs">
											<p className="font-medium">
												Sudah tercatat menunggu ACC ({existingOrders.length}):
											</p>
											<ul className="mt-1 flex flex-col gap-1">
												{existingOrders.map((order) => (
													<li
														key={order.id}
														className="flex justify-between gap-2 text-muted-foreground"
													>
														<span className="truncate">
															{order.description}
														</span>
														<span>{formatRupiah(order.amount)}</span>
													</li>
												))}
											</ul>
										</div>
									)}
								</div>
								<Button type="submit" disabled={createRecap.isPending}>
									{createRecap.isPending ? "Menyimpan..." : "Simpan Rekap"}
								</Button>
							</form>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Riwayat Pemasukan</CardTitle>
						<CardDescription>10 pemasukan terakhir.</CardDescription>
					</CardHeader>
					<CardContent>
						{incomes.length > 0 ? (
							<ul className="divide-y">
								{incomes.slice(0, 10).map((m) => (
									<li
										key={m.id}
										className="flex items-center justify-between gap-3 py-2 text-sm"
									>
										<div className="min-w-0">
											<p className="truncate font-medium">
												{m.description}
											</p>
											<p className="text-xs text-muted-foreground">
												{formatDate(m.createdAt)}
											</p>
										</div>
										<div className="flex shrink-0 items-center gap-2">
											<span className="font-medium text-emerald-500">
												+{formatRupiah(m.amountIn)}
											</span>
											{m.attachmentUrl && (
												<a
													href={m.attachmentUrl}
													target="_blank"
													rel="noreferrer"
													className="text-xs underline"
												>
													Bukti
												</a>
											)}
											<TransactionActions row={m} />
										</div>
									</li>
								))}
							</ul>
						) : (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Belum ada pemasukan.
							</p>
						)}
					</CardContent>
				</Card>
			</div>

			<TransactionConfirmDialog
				open={confirmTab === "tambahan"}
				onOpenChange={(open) => !open && setConfirmTab(null)}
				title="Simpan pemasukan ini?"
				pending={createIncome.isPending}
				onConfirm={saveIncome}
				rows={[
					{ label: "Tanggal", value: formatDate(new Date(date)) },
					{ label: "Kategori", value: incomeCategoryName },
					{
						label: "Keterangan",
						value: description || "-",
					},
					{ label: "Nominal", value: formatRupiah(Number(amount) || 0) },
					{
						label: "Sumber dana",
						value: method === "CASH" ? "Cash" : "Transfer",
					},
				]}
			/>
			<TransactionConfirmDialog
				open={confirmTab === "rekap"}
				onOpenChange={(open) => !open && setConfirmTab(null)}
				title="Simpan rekap shift ini?"
				pending={createRecap.isPending}
				onConfirm={saveRecap}
				rows={[
					{ label: "Tanggal", value: formatDate(new Date(date)) },
					{ label: "Shift", value: shift === "PAGI" ? "Pagi" : "Malam" },
					{
						label: "Omzet Cash",
						value: formatRupiah(Number(cashIncome) || 0),
					},
					{
						label: "Omzet Transfer",
						value: formatRupiah(Number(transferIncome) || 0),
					},
					...(recapOrders.length > 0
						? [
								{
									label: "Pesanan belum dibayar",
									value: `${recapOrders.length} pesanan · ${formatRupiah(recapOrdersTotal)}`,
								},
							]
						: []),
				]}
			/>
		</section>
	);
}
