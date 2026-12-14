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
import { useBalances, useCategories, useCreateAdjustment, useMovements } from "@/hooks/useFinance";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatRupiah } from "@/lib/format";
import { AnimatedRupiah } from "@/components/motion/AnimatedRupiah";

type AccountType = "CASH" | "TRANSFER";

const tabs: Array<{ id: AccountType | undefined; label: string }> = [
	{ id: undefined, label: "Semua" },
	{ id: "CASH", label: "Cash" },
	{ id: "TRANSFER", label: "Transfer" },
];

export function MutasiPage() {
	const [accountType, setAccountType] = useState<AccountType | undefined>();
	const [limit, setLimit] = useState(25);
	// PRD 2.J: MVP filters are date range and category.
	const [from, setFrom] = useState("");
	const [to, setTo] = useState("");
	const [categoryId, setCategoryId] = useState("");
	const { data: categories } = useCategories();
	const { data: balances } = useBalances();
	const { data: movements, isLoading } = useMovements(accountType, 0, limit, {
		from,
		to,
		categoryId,
	});
	const createAdjustment = useCreateAdjustment();
	const { user } = useUser();
	const hydrated = useHydrated();
	const isOwner = hydrated && user?.user.appRole === "OWNER";
	const [adjustAccount, setAdjustAccount] = useState<AccountType>("CASH");
	const [adjustAmount, setAdjustAmount] = useState("");
	const [adjustReason, setAdjustReason] = useState("");

	const rows = movements ?? [];

	// PRD 2.A: opening balances and corrections are entered as an adjustment so
	// the movement history always explains every rupiah.
	async function submitAdjustment(e: React.FormEvent) {
		e.preventDefault();
		const amount = Number(adjustAmount);
		if (!Number.isFinite(amount) || amount === 0) {
			toast.error("Nominal tidak boleh nol");
			return;
		}
		if (adjustReason.trim().length < 3) {
			toast.error("Alasan wajib diisi");
			return;
		}
		try {
			await createAdjustment.mutateAsync({
				accountType: adjustAccount,
				amount,
				reason: adjustReason.trim(),
			});
			toast.success("Saldo disesuaikan");
			setAdjustAmount("");
			setAdjustReason("");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Mutasi Saldo</h1>
				<p className="text-sm text-muted-foreground">
					Setiap perubahan saldo Cash dan Transfer, urut dari yang terbaru.
				</p>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Saldo Cash</CardDescription>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tracking-tight">
							<AnimatedRupiah value={balances?.cash} />
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Saldo Transfer</CardDescription>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tracking-tight">
							<AnimatedRupiah value={balances?.transfer} />
						</p>
					</CardContent>
				</Card>
			</div>

			{isOwner && (
				<Card>
					<CardHeader>
						<CardTitle>Saldo Awal / Penyesuaian</CardTitle>
					<CardDescription>
						Isi saldo awal toko atau koreksi saldo. Nominal negatif mengurangi
						saldo.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						onSubmit={submitAdjustment}
						className="flex flex-wrap items-end gap-3"
					>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="adjust-account">Akun</Label>
							<NativeSelect
								id="adjust-account"
								value={adjustAccount}
								onChange={(e) =>
									setAdjustAccount(e.target.value as AccountType)
								}
							>
								<NativeSelectOption value="CASH">Cash</NativeSelectOption>
								<NativeSelectOption value="TRANSFER">Transfer</NativeSelectOption>
							</NativeSelect>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="adjust-amount">Nominal (Rp)</Label>
							<Input
								id="adjust-amount"
								type="number"
								inputMode="numeric"
								value={adjustAmount}
								onChange={(e) => setAdjustAmount(e.target.value)}
							/>
						</div>
						<div className="flex min-w-48 flex-1 flex-col gap-1.5">
							<Label htmlFor="adjust-reason">Alasan</Label>
							<Input
								id="adjust-reason"
								placeholder="Saldo awal toko"
								value={adjustReason}
								onChange={(e) => setAdjustReason(e.target.value)}
							/>
						</div>
						<Button type="submit" disabled={createAdjustment.isPending}>
							{createAdjustment.isPending ? "Menyimpan..." : "Simpan"}
						</Button>
					</form>
				</CardContent>
			</Card>
			)}

			<Card>
				<CardHeader>
					<CardTitle>Riwayat Mutasi</CardTitle>
					<CardDescription>
						Menampilkan {rows.length} mutasi terakhir.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					<div className="flex flex-wrap gap-2">
						{tabs.map((tab) => (
							<Button
								key={tab.label}
								size="sm"
								variant={accountType === tab.id ? "default" : "outline"}
								onClick={() => {
									setAccountType(tab.id);
									setLimit(25);
								}}
							>
								{tab.label}
							</Button>
						))}
					</div>
					<div className="flex flex-wrap items-end gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="filter-from">Dari</Label>
							<Input
								id="filter-from"
								type="date"
								value={from}
								onChange={(e) => setFrom(e.target.value)}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="filter-to">Sampai</Label>
							<Input
								id="filter-to"
								type="date"
								value={to}
								onChange={(e) => setTo(e.target.value)}
							/>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="filter-category">Kategori</Label>
							<NativeSelect
								id="filter-category"
								value={categoryId}
								onChange={(e) => setCategoryId(e.target.value)}
							>
								<NativeSelectOption value="">Semua</NativeSelectOption>
								{[...(categories?.income ?? []), ...(categories?.expense ?? [])].map(
									(category) => (
										<NativeSelectOption key={category.id} value={category.id}>
											{category.name}
										</NativeSelectOption>
									),
								)}
							</NativeSelect>
						</div>
					</div>

					{rows.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-muted-foreground">
										<th className="py-2 font-medium">Waktu</th>
										<th className="py-2 font-medium">Keterangan</th>
										<th className="py-2 font-medium">Akun</th>
										<th className="py-2 text-right font-medium">Masuk</th>
										<th className="py-2 text-right font-medium">Keluar</th>
										<th className="py-2 text-right font-medium">Saldo Sebelum</th>
										<th className="py-2 text-right font-medium">Saldo Sesudah</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((m) => (
										<tr key={m.id} className="border-b last:border-0">
											<td className="py-2 whitespace-nowrap">
												{new Date(m.createdAt).toLocaleString("id-ID", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</td>
											<td className="py-2">{m.description}</td>
											<td className="py-2">{m.account?.name ?? "-"}</td>
											<td className="py-2 text-right text-emerald-500">
												{m.amountIn ? formatRupiah(m.amountIn) : "-"}
											</td>
											<td className="py-2 text-right text-rose-500">
												{m.amountOut ? formatRupiah(m.amountOut) : "-"}
											</td>
											<td className="py-2 text-right text-muted-foreground">
												{formatRupiah(m.balanceBefore)}
											</td>
											<td className="py-2 text-right font-medium">
												{formatRupiah(m.balanceAfter)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							{isLoading ? "Memuat mutasi…" : "Belum ada mutasi saldo."}
						</p>
					)}

					{rows.length === limit && (
						<Button
							variant="outline"
							className="self-start"
							onClick={() => setLimit((l) => Math.min(l + 25, 100))}
							disabled={limit >= 100}
						>
							Muat lebih banyak
						</Button>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
