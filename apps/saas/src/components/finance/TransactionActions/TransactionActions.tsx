"use client";

import { useState } from "react";
import { Button } from "@repo/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { toast } from "sonner";
import {
	useDeleteTransaction,
	useUpdateTransaction,
} from "@/hooks/useFinance";
import { useUser } from "@/hooks/useUser";
import type { MovementRow } from "@/lib/finance-types";
import { formatDate, formatRupiah } from "@/lib/format";

// Shared edit/delete form: both require a reason (audit trail) and echo the
// updatedAt the row was rendered with, so a stale form cannot overwrite newer data.
export function TransactionActions({ row }: { row: MovementRow }) {
	const { user } = useUser();
	const isOwner = user?.user.appRole === "OWNER";
	const canDelete = isOwner && row.editable;

	const [open, setOpen] = useState(false);
	const [mode, setMode] = useState<"edit" | "delete">("edit");
	const [amount, setAmount] = useState(String(row.amountIn || row.amountOut));
	const [description, setDescription] = useState(row.description ?? "");
	const [reason, setReason] = useState("");

	const update = useUpdateTransaction();
	const remove = useDeleteTransaction();
	const pending = update.isPending || remove.isPending;

	// Admin's 24h edit window is enforced by the server; no need to guess here.
	if (!row.editable) return null;

	function openWith(nextMode: "edit" | "delete") {
		setMode(nextMode);
		setReason("");
		setAmount(String(row.amountIn || row.amountOut));
		setDescription(row.description ?? "");
		setOpen(true);
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (reason.trim().length < 3) {
			toast.error("Alasan wajib diisi (min. 3 karakter)");
			return;
		}
		try {
			if (mode === "delete") {
				await remove.mutateAsync({
					id: row.id,
					reason,
					expectedUpdatedAt: row.updatedAt,
				});
				toast.success("Transaksi dihapus");
			} else {
				const value = Number(amount);
				if (!value || value <= 0) {
					toast.error("Nominal harus lebih dari 0");
					return;
				}
				const result = await update.mutateAsync({
					id: row.id,
					data: {
						amount: value,
						description: description || null,
						reason,
						expectedUpdatedAt: row.updatedAt,
					},
				});
				toast.success("Transaksi diperbarui");
				if (result?.negative) toast.warning("Saldo menjadi negatif");
			}
			setOpen(false);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<div className="flex shrink-0 items-center gap-1">
				<Button
					size="sm"
					variant="ghost"
					onClick={() => openWith("edit")}
					aria-label="Edit transaksi"
				>
					Edit
				</Button>
				{canDelete && (
					<Button
						size="sm"
						variant="ghost"
						className="text-rose-500 hover:text-rose-500"
						onClick={() => openWith("delete")}
					>
						Hapus
					</Button>
				)}
			</div>
			<DialogContent>
				<form onSubmit={submit} className="flex flex-col gap-4">
					<DialogHeader>
						<DialogTitle>
							{mode === "delete" ? "Hapus Transaksi" : "Edit Transaksi"}
						</DialogTitle>
						<DialogDescription>
							{row.description || "(tanpa keterangan)"} ·{" "}
							{formatRupiah(row.amountIn || row.amountOut)} ·{" "}
							{formatDate(row.createdAt)}
						</DialogDescription>
					</DialogHeader>

					{mode === "edit" && (
						<>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="tx-amount">Nominal (Rp)</Label>
								<Input
									id="tx-amount"
									type="number"
									min={0}
									inputMode="numeric"
									value={amount}
									onChange={(e) => setAmount(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="tx-description">Keterangan</Label>
								<Input
									id="tx-description"
									value={description}
									onChange={(e) => setDescription(e.target.value)}
								/>
							</div>
						</>
					)}

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="tx-reason">
							Alasan {mode === "delete" ? "penghapusan" : "perubahan"}
						</Label>
						<Input
							id="tx-reason"
							placeholder="Contoh: salah input nominal"
							value={reason}
							onChange={(e) => setReason(e.target.value)}
						/>
					</div>

					<DialogFooter>
						<DialogClose asChild>
							<Button type="button" variant="outline">
								Batal
							</Button>
						</DialogClose>
						<Button
							type="submit"
							variant={mode === "delete" ? "destructive" : "default"}
							disabled={pending}
						>
							{pending
								? "Memproses..."
								: mode === "delete"
									? "Hapus"
									: "Simpan"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
