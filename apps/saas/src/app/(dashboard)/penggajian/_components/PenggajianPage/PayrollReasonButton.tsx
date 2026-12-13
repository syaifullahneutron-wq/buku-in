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
	useCancelPayrollPayment,
	useRevertPayrollPeriod,
} from "@/hooks/usePayroll";
import { formatRupiah } from "@/lib/format";

const MODES = {
	cancel: {
		trigger: "Batalkan Pembayaran",
		title: "Batalkan Pembayaran Gaji",
		description: (totalNet: number) =>
			`Saldo dikembalikan lewat transaksi pembalik sebesar ${formatRupiah(totalNet)} dan status periode kembali ke Draft.`,
		action: "Batalkan",
		success: "Pembayaran gaji dibatalkan",
	},
	revert: {
		trigger: "Kembalikan ke Draft",
		title: "Kembalikan ke Draft",
		description: () =>
			"Periode dibuka lagi supaya komponen gaji bisa diperbaiki, lalu diajukan ulang.",
		action: "Kembalikan",
		success: "Periode dikembalikan ke Draft",
	},
} as const;

/** PRD 3.H/I: paid payments are cancelled, pending ones revert to Draft. Both need a reason. */
export function PayrollReasonButton({
	periodId,
	totalNet,
	mode,
}: {
	periodId: string;
	totalNet: number;
	mode: keyof typeof MODES;
}) {
	const [open, setOpen] = useState(false);
	const [reason, setReason] = useState("");
	const cancelPayment = useCancelPayrollPayment();
	const revertPeriod = useRevertPayrollPeriod();
	const labels = MODES[mode];
	const pending = cancelPayment.isPending || revertPeriod.isPending;

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (reason.trim().length < 3) {
			toast.error("Alasan wajib diisi (min. 3 karakter)");
			return;
		}
		try {
			if (mode === "cancel") {
				await cancelPayment.mutateAsync({ id: periodId, reason });
			} else {
				await revertPeriod.mutateAsync({ id: periodId, reason });
			}
			toast.success(labels.success);
			setOpen(false);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal memproses");
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Button
				size="sm"
				variant={mode === "cancel" ? "outline" : "ghost"}
				onClick={() => setOpen(true)}
			>
				{labels.trigger}
			</Button>
			<DialogContent>
				<form onSubmit={submit} className="flex flex-col gap-4">
					<DialogHeader>
						<DialogTitle>{labels.title}</DialogTitle>
						<DialogDescription>{labels.description(totalNet)}</DialogDescription>
					</DialogHeader>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={`payroll-reason-${periodId}`}>Alasan</Label>
						<Input
							id={`payroll-reason-${periodId}`}
							placeholder="Contoh: transfer gagal"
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
							variant={mode === "cancel" ? "destructive" : "default"}
							disabled={pending}
						>
							{pending ? "Memproses..." : labels.action}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}