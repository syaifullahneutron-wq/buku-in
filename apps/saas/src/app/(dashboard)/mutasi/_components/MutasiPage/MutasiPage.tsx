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
import { useBalances, useMovements } from "@/hooks/useFinance";
import { formatRupiah } from "@/lib/format";

type AccountType = "CASH" | "TRANSFER";

const tabs: Array<{ id: AccountType | undefined; label: string }> = [
	{ id: undefined, label: "Semua" },
	{ id: "CASH", label: "Cash" },
	{ id: "TRANSFER", label: "Transfer" },
];

export function MutasiPage() {
	const [accountType, setAccountType] = useState<AccountType | undefined>();
	const [limit, setLimit] = useState(25);
	const { data: balances } = useBalances();
	const { data: movements, isLoading } = useMovements(accountType, 0, limit);

	const rows = movements ?? [];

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
							{formatRupiah(balances?.cash)}
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Saldo Transfer</CardDescription>
					</CardHeader>
					<CardContent>
						<p className="text-2xl font-semibold tracking-tight">
							{formatRupiah(balances?.transfer)}
						</p>
					</CardContent>
				</Card>
			</div>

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
										<th className="py-2 text-right font-medium">Saldo</th>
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
