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
import { NativeSelect, NativeSelectOption } from "@repo/ui/native-select";
import { toast } from "sonner";
import {
	useCategories,
	useCreateExpense,
	useMovements,
} from "@/hooks/useFinance";
import { TransactionActions } from "@/components/finance/TransactionActions/TransactionActions";
import { TransactionConfirmDialog } from "@/components/finance/TransactionConfirmDialog/TransactionConfirmDialog";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

// 2MB cap keeps the data URL small enough for the text column.
const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

type ExpenseType = "SHIFT_PAGI" | "SHIFT_MALAM" | "GENERAL";

export function PengeluaranPage() {
	const [date, setDate] = useState(toDateInput(new Date()));
	const [type, setType] = useState<ExpenseType>("GENERAL");
	const [categoryId, setCategoryId] = useState("");
	const [description, setDescription] = useState("");
	const [amount, setAmount] = useState("");
	const [method, setMethod] = useState<"CASH" | "TRANSFER">("CASH");
	const [attachmentUrl, setAttachmentUrl] = useState<string | undefined>();
	// PRD 2.H: the pop-up shows the values once more before saving.
	const [confirming, setConfirming] = useState(false);

	const { data: categories } = useCategories();
	const { data: movements } = useMovements();
	const createExpense = useCreateExpense();

	const expenses = (movements ?? []).filter(
		(m) => m.type === "EXPENSE" || m.type === "RENT" || m.type === "SALARY",
	);

	async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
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

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		const value = Number(amount);
		if (!value || value <= 0) {
			toast.error("Nominal harus lebih dari 0");
			return;
		}
		setConfirming(true);
	}

	async function save() {
		const value = Number(amount);
		try {
			const result = await createExpense.mutateAsync({
				date: new Date(date),
				type,
				categoryId: categoryId || undefined,
				description: description || undefined,
				amount: value,
				method,
				attachmentUrl,
			});
			toast.success("Pengeluaran tercatat");
			if (result?.negative) {
				toast.warning("Saldo menjadi negatif");
			}
			setAmount("");
			setDescription("");
			setAttachmentUrl(undefined);
			setConfirming(false);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Pengeluaran</h1>
				<p className="text-sm text-muted-foreground">
					Catat biaya operasional, termasuk pengeluaran per shift.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Catat Pengeluaran</CardTitle>
						<CardDescription>
							Saldo cash/transfer otomatis berkurang.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={submit} className="flex flex-col gap-3">
							<div className="grid gap-3 sm:grid-cols-2">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="expense-date">Tanggal</Label>
									<Input
										id="expense-date"
										type="date"
										value={date}
										onChange={(e) => setDate(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="expense-method">Metode</Label>
									<NativeSelect
										id="expense-method"
										className="w-full"
										value={method}
										onChange={(e) =>
											setMethod(e.target.value as "CASH" | "TRANSFER")
										}
									>
										<NativeSelectOption value="CASH">Cash</NativeSelectOption>
										<NativeSelectOption value="TRANSFER">
											Transfer
										</NativeSelectOption>
									</NativeSelect>
								</div>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="expense-type">Jenis</Label>
								<NativeSelect
									id="expense-type"
									className="w-full"
									value={type}
									onChange={(e) => setType(e.target.value as ExpenseType)}
								>
									<NativeSelectOption value="GENERAL">
										Umum
									</NativeSelectOption>
									<NativeSelectOption value="SHIFT_PAGI">
										Shift Pagi
									</NativeSelectOption>
									<NativeSelectOption value="SHIFT_MALAM">
										Shift Malam
									</NativeSelectOption>
								</NativeSelect>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="expense-category">Kategori</Label>
								<NativeSelect
									id="expense-category"
									className="w-full"
									value={categoryId}
									onChange={(e) => setCategoryId(e.target.value)}
								>
									<NativeSelectOption value="">
										Tanpa kategori
									</NativeSelectOption>
									{(categories?.expense ?? []).filter((c) => c.isActive).map((c) => (
										<NativeSelectOption key={c.id} value={c.id}>
											{c.name}
										</NativeSelectOption>
									))}
								</NativeSelect>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="expense-description">Keterangan</Label>
								<Input
									id="expense-description"
									placeholder="Contoh: beli kertas A4"
									value={description}
									onChange={(e) => setDescription(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="expense-amount">Nominal (Rp)</Label>
								<Input
									id="expense-amount"
									type="number"
									min={0}
									inputMode="numeric"
									placeholder="0"
									value={amount}
									onChange={(e) => setAmount(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="expense-attachment">
									Lampiran (gambar, maks 2MB)
								</Label>
								<Input
									id="expense-attachment"
									type="file"
									accept="image/png,image/jpeg"
									onChange={onFile}
									className="file:text-foreground"
								/>
							</div>
							<Button type="submit" disabled={createExpense.isPending}>
								{createExpense.isPending ? "Menyimpan..." : "Simpan Pengeluaran"}
							</Button>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Riwayat Pengeluaran</CardTitle>
						<CardDescription>
							Termasuk sewa otomatis dan gaji karyawan.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{expenses.length > 0 ? (
							<ul className="divide-y">
								{expenses.slice(0, 10).map((m) => (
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
											<span className="font-medium text-rose-500">
												-{formatRupiah(m.amountOut)}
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
								Belum ada pengeluaran.
							</p>
						)}
					</CardContent>
				</Card>
			</div>

			<TransactionConfirmDialog
				open={confirming}
				onOpenChange={setConfirming}
				title="Simpan pengeluaran ini?"
				pending={createExpense.isPending}
				onConfirm={save}
				rows={[
					{ label: "Tanggal", value: formatDate(new Date(date)) },
					{
						label: "Jenis",
						value:
							type === "GENERAL"
								? "Umum"
								: type === "SHIFT_PAGI"
									? "Shift Pagi"
									: "Shift Malam",
					},
					{
						label: "Kategori",
						value:
							categories?.expense.find((c) => c.id === categoryId)?.name ??
							"Tanpa kategori",
					},
					{ label: "Keterangan", value: description || "-" },
					{ label: "Nominal", value: formatRupiah(Number(amount) || 0) },
					{
						label: "Sumber dana",
						value: method === "CASH" ? "Cash" : "Transfer",
					},
				]}
			/>
		</section>
	);
}
