"use client";

import { useState } from "react";
import { Badge } from "@repo/ui/badge";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/select";
import { useAuditLogs } from "@/hooks/useBusinessSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import type { AuditLogRow } from "@/lib/finance-types";

const entities = [
	{ value: "all", label: "Semua entitas" },
	{ value: "income", label: "Pemasukan" },
	{ value: "expense", label: "Pengeluaran" },
	{ value: "business_profile", label: "Profil usaha" },
	{ value: "balance_adjustment", label: "Penyesuaian saldo" },
	{ value: "payroll_period", label: "Penggajian" },
];

const actionLabel: Record<string, string> = {
	CREATE: "Dibuat",
	UPDATE: "Diubah",
	DELETE: "Dihapus",
	ADJUST: "Disesuaikan",
	LOGIN: "Login",
	LOGOUT: "Logout",
};

export function AuditLogPage() {
	const { user, isLoading } = useUser();
	const hydrated = useHydrated();
	const isOwner = user?.user.appRole === "OWNER";
	const [entity, setEntity] = useState("all");
	const { data: logs } = useAuditLogs(entity === "all" ? undefined : entity);

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	const rows = logs ?? [];

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Audit Log</h1>
				<p className="text-sm text-muted-foreground">
					Riwayat perubahan data beserta pelaku dan alasannya.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Riwayat Aktivitas</CardTitle>
					<CardDescription>
						Menampilkan {rows.length} aktivitas terakhir.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					<Select value={entity} onValueChange={setEntity}>
						<SelectTrigger className="w-full sm:w-64">
							<SelectValue placeholder="Filter entitas" />
						</SelectTrigger>
						<SelectContent>
							{entities.map((item) => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{rows.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-muted-foreground">
										<th className="py-2 font-medium">Waktu</th>
										<th className="py-2 font-medium">Pelaku</th>
										<th className="py-2 font-medium">Aksi</th>
										<th className="py-2 font-medium">Entitas</th>
										<th className="py-2 font-medium">Detail</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((log) => (
										<tr key={log.id} className="border-b align-top last:border-0">
											<td className="py-2 whitespace-nowrap">
												{new Date(log.createdAt).toLocaleString("id-ID", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</td>
											<td className="py-2">
												{log.user?.name ?? log.user?.email ?? "-"}
											</td>
											<td className="py-2">
												<Badge variant="secondary">
													{actionLabel[log.action] ?? log.action}
												</Badge>
											</td>
											<td className="py-2">
												{entities.find((e) => e.value === log.entity)?.label ??
													log.entity}
											</td>
											<td className="py-2">
												<LogDetail log={log} />
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Belum ada aktivitas tercatat.
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}

function LogDetail({ log }: { log: AuditLogRow }) {
	const values = log.newValues ?? log.oldValues;
	return (
		<div className="flex flex-col gap-1">
			{log.reason && <span>Alasan: {log.reason}</span>}
			{values && (
				<code className="text-xs text-muted-foreground break-all">
					{Object.entries(values)
						.filter(([, value]) => value !== null && value !== undefined)
						.map(([key, value]) => `${key}: ${String(value)}`)
						.join(", ")}
				</code>
			)}
		</div>
	);
}
