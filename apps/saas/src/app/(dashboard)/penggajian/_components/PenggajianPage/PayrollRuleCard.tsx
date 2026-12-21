"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import type { PayrollRuleInputData } from "@repo/validations/payroll";
import { toast } from "sonner";
import { usePayrollRule, useSavePayrollRule } from "@/hooks/usePayroll";

const FIELDS: Array<{ key: keyof PayrollRuleInputData; label: string }> = [
	{ key: "bonusOnTime", label: "Bonus tepat waktu (per hari)" },
	{ key: "bonusOnTimeMinDays", label: "Minimal hari tepat waktu untuk bonus" },
	{ key: "deductLate", label: "Potongan terlambat (per hari)" },
	{ key: "deductAbsent", label: "Potongan alpa (per hari)" },
	{ key: "deductLeave", label: "Potongan izin (per hari)" },
	{ key: "deductSick", label: "Potongan sakit (per hari)" },
	{ key: "deductHoliday", label: "Potongan libur toko (per hari, 0 = tetap dibayar)" },
	{ key: "targetPagi", label: "Target pemasukan Shift Pagi" },
	{ key: "targetMalam", label: "Target pemasukan Shift Malam" },
	{ key: "bonusDailyTarget", label: "Bonus per hari target tercapai (0 = nonaktif)" },
];

/** PRD 3.F: the Owner sets these once; new periods use them as the starting point. */
export function PayrollRuleCard() {
	const { data: rule } = usePayrollRule();
	const save = useSavePayrollRule();

	async function submit(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const amount = (key: keyof PayrollRuleInputData) =>
			Number(form.get(key)) || 0;
		try {
			const data = Object.fromEntries(
				FIELDS.map((field) => [field.key, amount(field.key)]),
			) as PayrollRuleInputData;
			await save.mutateAsync(data);
			toast.success("Aturan gaji disimpan");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Aturan Gaji</CardTitle>
				<CardDescription>
					Dipakai saat periode baru dibuat; komponen tiap karyawan masih bisa
					diubah manual. Target shift menghitung omzet rekap ditambah pesanan
					yang dikerjakan shift itu, sudah dibayar maupun belum.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={submit} className="flex flex-wrap items-end gap-3">
					{FIELDS.map((field) => (
						<div key={field.key} className="flex flex-col gap-1.5">
							<Label htmlFor={`rule-${field.key}`}>{field.label}</Label>
							<Input
								id={`rule-${field.key}`}
								name={field.key}
								type="number"
								min={0}
								inputMode="numeric"
								key={`${field.key}-${rule?.[field.key] ?? 0}`}
								defaultValue={rule?.[field.key] ?? 0}
							/>
						</div>
					))}
					<Button type="submit" disabled={save.isPending}>
						{save.isPending ? "Menyimpan..." : "Simpan Aturan"}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}