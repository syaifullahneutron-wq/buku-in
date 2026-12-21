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
import { toast } from "sonner";
import { useCancelOrder, useOrders, usePayOrder } from "@/hooks/useFinance";
import { TransactionConfirmDialog } from "@/components/finance/TransactionConfirmDialog/TransactionConfirmDialog";
import type { OrderRow } from "@/lib/finance-types";
import { formatDate, formatRupiah } from "@/lib/format";

type PendingAction =
	| { order: OrderRow; kind: "pay"; method: "CASH" | "TRANSFER" }
	| { order: OrderRow; kind: "cancel" };

export function PesananPage() {
	const [confirming, setConfirming] = useState<PendingAction | null>(null);
	const { data: orders, isLoading } = useOrders("PENDING");
	const payOrder = usePayOrder();
	const cancelOrder = useCancelOrder();

	const rows = orders ?? [];
	const total = rows.reduce((sum, row) => sum + row.amount, 0);

	async function confirm() {
		if (!confirming) return;
		try {
			if (confirming.kind === "pay") {
				await payOrder.mutateAsync({
					id: confirming.order.id,
					method: confirming.method,
				});
				toast.success("Pesanan dibayar dan masuk ke pemasukan shift");
			} else {
				await cancelOrder.mutateAsync(confirming.order.id);
				toast.success("Pesanan hangus dicatat sebagai rugi");
			}
			setConfirming(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Pesanan</h1>
				<p className="text-sm text-muted-foreground">
					Pesanan pelanggan yang belum dibayar. Setelah ACC, nilainya masuk ke
					pemasukan shift yang mengerjakan.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Belum Dibayar</CardTitle>
					<CardDescription>
						{rows.length} pesanan, total {formatRupiah(total)}. Belum dihitung ke
						omzet atau saldo.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{rows.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-muted-foreground">
										<th className="py-2 font-medium">Tanggal</th>
										<th className="py-2 font-medium">Shift</th>
										<th className="py-2 font-medium">Keterangan</th>
										<th className="py-2 text-right font-medium">Nominal</th>
										<th className="py-2 text-right font-medium">ACC</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((order) => (
										<tr key={order.id} className="border-b last:border-0">
											<td className="py-2">{formatDate(order.date)}</td>
											<td className="py-2">
												{order.shift === "PAGI" ? "Pagi" : "Malam"}
											</td>
											<td className="py-2">{order.description}</td>
											<td className="py-2 text-right font-medium">
												{formatRupiah(order.amount)}
											</td>
											<td className="py-2">
												<div className="flex flex-wrap justify-end gap-1">
													<Button
														size="sm"
														onClick={() =>
															setConfirming({
																order,
																kind: "pay",
																method: "CASH",
															})
														}
													>
														Cash
													</Button>
													<Button
														size="sm"
														variant="outline"
														onClick={() =>
															setConfirming({
																order,
																kind: "pay",
																method: "TRANSFER",
															})
														}
													>
														Transfer
													</Button>
													<Button
														size="sm"
														variant="destructive"
														onClick={() =>
															setConfirming({ order, kind: "cancel" })
														}
													>
														Hangus
													</Button>
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							{isLoading ? "Memuat pesanan…" : "Tidak ada pesanan belum dibayar."}
						</p>
					)}
				</CardContent>
			</Card>

			<TransactionConfirmDialog
				open={Boolean(confirming)}
				onOpenChange={(open) => !open && setConfirming(null)}
				title={
					confirming?.kind === "cancel"
						? "Tandai pesanan hangus?"
						: "Tandai pesanan sudah dibayar?"
				}
				pending={payOrder.isPending || cancelOrder.isPending}
				onConfirm={confirm}
				rows={
					confirming
						? [
								{ label: "Tanggal", value: formatDate(confirming.order.date) },
								{
									label: "Shift",
									value: confirming.order.shift === "PAGI" ? "Pagi" : "Malam",
								},
								{ label: "Keterangan", value: confirming.order.description },
								{
									label: "Nominal",
									value: formatRupiah(confirming.order.amount),
								},
								{
									label: "Metode",
									value:
										confirming.kind === "cancel"
											? "Hangus (dicatat sebagai rugi)"
											: confirming.method === "CASH"
												? "Cash"
												: "Transfer",
								},
							]
						: []
				}
			/>
		</section>
	);
}
