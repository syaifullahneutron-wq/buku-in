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
import { toast } from "sonner";
import {
	useCreateLoss,
	useDeleteLoss,
	useLosses,
	useUpdateLoss,
} from "@/hooks/useFinance";
import { formatDate, formatRupiah, toDateInput } from "@/lib/format";

export function RugiPage() {
	const [date, setDate] = useState(toDateInput(new Date()));
	const [description, setDescription] = useState("");
	const [amount, setAmount] = useState("");
	const [editingId, setEditingId] = useState<string | null>(null);

	const { data: losses, isLoading } = useLosses();
	const createLoss = useCreateLoss();
	const updateLoss = useUpdateLoss();
	const deleteLoss = useDeleteLoss();

	const rows = losses ?? [];
	const total = rows.reduce((sum, row) => sum + row.amount, 0);
	const saving = createLoss.isPending || updateLoss.isPending;

	function resetForm() {
		setEditingId(null);
		setDate(toDateInput(new Date()));
		setDescription("");
		setAmount("");
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		const value = Number(amount);
		if (!description.trim()) {
			toast.error("Keterangan wajib diisi");
			return;
		}
		if (!value || value <= 0) {
			toast.error("Nominal harus lebih dari 0");
			return;
		}
		try {
			if (editingId) {
				await updateLoss.mutateAsync({
					id: editingId,
					data: {
						date: new Date(date),
						description: description.trim(),
						amount: value,
					},
				});
				toast.success("Rugi diperbarui");
			} else {
				await createLoss.mutateAsync({
					date: new Date(date),
					description: description.trim(),
					amount: value,
				});
				toast.success("Rugi dicatat");
			}
			resetForm();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	function startEdit(row: { id: string; date: string; description: string; amount: number }) {
		setEditingId(row.id);
		setDate(toDateInput(row.date));
		setDescription(row.description);
		setAmount(String(row.amount));
	}

	async function remove(id: string) {
		if (!window.confirm("Hapus catatan rugi ini?")) return;
		try {
			await deleteLoss.mutateAsync(id);
			if (editingId === id) resetForm();
			toast.success("Rugi dihapus");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menghapus");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Rugi</h1>
				<p className="text-sm text-muted-foreground">
					Kerugian dari pesanan hangus dan input manual. Tidak mengurangi saldo
					Cash atau Transfer.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>
							{editingId ? "Ubah Rugi Manual" : "Tambah Rugi Manual"}
						</CardTitle>
						<CardDescription>
							Untuk kerugian di luar pesanan hangus, misalnya bahan rusak.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={submit} className="flex flex-col gap-3">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="loss-date">Tanggal</Label>
								<Input
									id="loss-date"
									type="date"
									value={date}
									onChange={(e) => setDate(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="loss-description">Keterangan</Label>
								<Input
									id="loss-description"
									placeholder="Contoh: kertas rusak terkena air"
									value={description}
									onChange={(e) => setDescription(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="loss-amount">Nominal (Rp)</Label>
								<Input
									id="loss-amount"
									type="number"
									min={1}
									inputMode="numeric"
									placeholder="0"
									value={amount}
									onChange={(e) => setAmount(e.target.value)}
								/>
							</div>
							<div className="flex gap-2">
								<Button type="submit" disabled={saving}>
									{saving
										? "Menyimpan..."
										: editingId
											? "Perbarui Rugi"
											: "Simpan Rugi"}
								</Button>
								{editingId && (
									<Button
										type="button"
										variant="outline"
										onClick={resetForm}
										disabled={saving}
									>
										Batal
									</Button>
								)}
							</div>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Daftar Rugi</CardTitle>
						<CardDescription>
							{rows.length} catatan, total {formatRupiah(total)}.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{rows.length > 0 ? (
							<ul className="divide-y">
								{rows.map((row) => (
									<li
										key={row.id}
										className="flex items-center justify-between gap-3 py-2 text-sm"
									>
										<div className="min-w-0">
											<p className="truncate font-medium">{row.description}</p>
											<p className="text-xs text-muted-foreground">
												{formatDate(row.date)} ·{" "}
												{row.source === "ORDER" ? "Otomatis" : "Manual"}
											</p>
										</div>
										<div className="flex shrink-0 items-center gap-2">
											<span className="font-medium text-rose-500">
												{formatRupiah(row.amount)}
											</span>
											{row.source === "MANUAL" && (
												<>
													<Button
														size="sm"
														variant="outline"
														onClick={() => startEdit(row)}
													>
														Ubah
													</Button>
													<Button
														size="sm"
														variant="destructive"
														onClick={() => remove(row.id)}
													>
														Hapus
													</Button>
												</>
											)}
										</div>
									</li>
								))}
							</ul>
						) : (
							<p className="py-6 text-center text-sm text-muted-foreground">
								{isLoading ? "Memuat rugi…" : "Belum ada catatan rugi."}
							</p>
						)}
					</CardContent>
				</Card>
			</div>
		</section>
	);
}
