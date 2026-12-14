"use client";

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

/** PRD 2.H: the user re-checks the values before a transaction is saved. */
export function TransactionConfirmDialog({
	open,
	onOpenChange,
	title,
	rows,
	pending,
	onConfirm,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	rows: Array<{ label: string; value: string }>;
	pending: boolean;
	onConfirm: () => void;
}) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>
						Periksa kembali nominal, tanggal, kategori, dan sumber dana.
					</DialogDescription>
				</DialogHeader>
				<dl className="grid gap-2 text-sm">
					{rows.map((row) => (
						<div key={row.label} className="flex justify-between gap-4">
							<dt className="text-muted-foreground">{row.label}</dt>
							<dd className="text-right font-medium">{row.value}</dd>
						</div>
					))}
				</dl>
				<DialogFooter>
					<DialogClose asChild>
						<Button variant="outline" disabled={pending}>
							Batal
						</Button>
					</DialogClose>
					<Button onClick={onConfirm} disabled={pending}>
						{pending ? "Menyimpan..." : "Konfirmasi & Simpan"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}