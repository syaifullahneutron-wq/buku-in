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
import { useUpdatePayrollItem } from "@/hooks/usePayroll";
import type { PayrollItemRow } from "@/lib/finance-types";
import { formatRupiah } from "@/lib/format";

const FIELDS: Array<{
	key: keyof Pick<
		PayrollItemRow,
		| "baseSalary"
		| "bonusOnTime"
		| "bonusTarget"
		| "bonusProject"
		| "bonusOvertime"
		| "deductLate"
		| "deductOther"
	>;
	label: string;
}> = [
	{ key: "baseSalary", label: "Gaji pokok (ganti = gaji akhir manual)" },
	{ key: "bonusOnTime", label: "Bonus ketepatan waktu" },
	{ key: "bonusTarget", label: "Bonus target shift" },
	{ key: "bonusProject", label: "Bonus proyek" },
	{ key: "bonusOvertime", label: "Bonus lembur" },
	{ key: "deductLate", label: "Potongan terlambat" },
	{ key: "deductOther", label: "Potongan kehadiran lain" },
];

/** PRD 3.E/H: the Owner reviews and adjusts every component while Draft. */
export function PayrollItemEditor({ item }: { item: PayrollItemRow }) {
	const [open, setOpen] = useState(false);
	const [values, setValues] = useState(() => ({
		baseSalary: String(item.baseSalary),
		bonusOnTime: String(item.bonusOnTime),
		bonusTarget: String(item.bonusTarget),
		bonusProject: String(item.bonusProject),
		bonusOvertime: String(item.bonusOvertime),
		deductLate: String(item.deductLate),
		deductOther: String(item.deductOther),
	}));
	// PRD 3.A: a manual final salary needs a written reason.
	const [reason, setReason] = useState("");
	// PRD 3.E: optional note for the project bonus.
	const [projectNote, setProjectNote] = useState(item.projectNote ?? "");
	const update = useUpdatePayrollItem();

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		const baseSalary = Number(values.baseSalary) || 0;
		if (baseSalary !== item.baseSalary && !reason.trim()) {
			toast.error("Alasan wajib diisi saat mengubah gaji pokok");
			return;
		}
		try {
			await update.mutateAsync({
				id: item.id,
				data: {
					bonusOnTime: Number(values.bonusOnTime) || 0,
					bonusTarget: Number(values.bonusTarget) || 0,
					bonusProject: Number(values.bonusProject) || 0,
					projectNote: projectNote.trim() || undefined,
					bonusOvertime: Number(values.bonusOvertime) || 0,
					deductLate: Number(values.deductLate) || 0,
					deductOther: Number(values.deductOther) || 0,
					// Only send the salary when it changed: the API requires a reason
					// for every baseSalary it receives.
					...(baseSalary !== item.baseSalary
						? { baseSalary, reason: reason.trim() }
						: {}),
				},
			});
			toast.success("Komponen gaji disimpan");
			setOpen(false);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
				Ubah
			</Button>
			<DialogContent>
				<form onSubmit={submit} className="flex flex-col gap-4">
					<DialogHeader>
						<DialogTitle>{item.employee?.fullName ?? "Karyawan"}</DialogTitle>
						<DialogDescription>
							Gaji pokok {formatRupiah(item.baseSalary)} · bersih{" "}
							{formatRupiah(item.netSalary)}
						</DialogDescription>
					</DialogHeader>

					<div className="grid gap-3 sm:grid-cols-2">
						{FIELDS.map((field) => (
							<div key={field.key} className="flex flex-col gap-1.5">
								<Label htmlFor={`${item.id}-${field.key}`}>{field.label}</Label>
								<Input
									id={`${item.id}-${field.key}`}
									type="number"
									min={0}
									inputMode="numeric"
									value={values[field.key]}
									onChange={(e) =>
										setValues((prev) => ({
											...prev,
											[field.key]: e.target.value,
										}))
									}
								/>
							</div>
						))}
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor={`${item.id}-project-note`}>Keterangan bonus proyek</Label>
						<Input
							id={`${item.id}-project-note`}
							value={projectNote}
							placeholder="Opsional, mis. nama proyek"
							onChange={(e) => setProjectNote(e.target.value)}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor={`${item.id}-reason`}>Alasan gaji akhir manual</Label>
						<Input
							id={`${item.id}-reason`}
							value={reason}
							placeholder="Wajib diisi bila gaji pokok diubah"
							onChange={(e) => setReason(e.target.value)}
						/>
					</div>

					<DialogFooter>
						<DialogClose asChild>
							<Button type="button" variant="outline">
								Batal
							</Button>
						</DialogClose>
						<Button type="submit" disabled={update.isPending}>
							{update.isPending ? "Menyimpan..." : "Simpan"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}