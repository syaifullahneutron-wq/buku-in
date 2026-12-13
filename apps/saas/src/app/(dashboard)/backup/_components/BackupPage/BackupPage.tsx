"use client";

import { useRef, useState } from "react";
import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { toast } from "sonner";
import {
	downloadBackupFile,
	useBackups,
	useCreateBackup,
	useRestoreBackup,
	useRestoreUpload,
} from "@/hooks/useBusinessSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";

export function BackupPage() {
	const { user, isLoading } = useUser();
	const hydrated = useHydrated();
	const isOwner = user?.user.appRole === "OWNER";
	const { data: backups } = useBackups();
	const createBackup = useCreateBackup();
	const restoreBackup = useRestoreBackup();
	const restoreUpload = useRestoreUpload();
	const fileRef = useRef<HTMLInputElement>(null);
	const [restoring, setRestoring] = useState(false);

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">
					Backup &amp; Restore
				</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">
					Backup &amp; Restore
				</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	async function handleCreate() {
		try {
			await createBackup.mutateAsync();
			toast.success("Backup dibuat");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal membuat backup");
		}
	}

	async function handleRestore(id: string) {
		if (
			!window.confirm(
				"Restore akan mengganti seluruh data toko dengan isi backup ini. Lanjutkan?",
			)
		) {
			return;
		}
		setRestoring(true);
		try {
			await restoreBackup.mutateAsync(id);
			toast.success("Data berhasil dipulihkan");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal memulihkan data");
		} finally {
			setRestoring(false);
		}
	}

	async function handleUpload(file: File | undefined) {
		if (!file) return;
		if (!window.confirm(`Pulihkan data dari file ${file.name}?`)) return;
		setRestoring(true);
		try {
			await restoreUpload.mutateAsync(file);
			toast.success("Data berhasil dipulihkan dari file");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "File backup tidak valid");
		} finally {
			setRestoring(false);
			if (fileRef.current) fileRef.current.value = "";
		}
	}

	const rows = backups ?? [];

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">
					Backup &amp; Restore
				</h1>
				<p className="text-sm text-muted-foreground">
					Salinan data toko harian dan manual. Backup otomatis dibuat setiap hari
					dan disimpan 30 hari.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Backup Manual</CardTitle>
					<CardDescription>
						Buat salinan sekarang, atau pulihkan dari file yang pernah diunduh.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-wrap items-center gap-2">
					<Button onClick={handleCreate} disabled={createBackup.isPending}>
						{createBackup.isPending ? "Membuat…" : "Buat backup sekarang"}
					</Button>
					<input
						ref={fileRef}
						type="file"
						accept="application/json"
						className="hidden"
						onChange={(e) => handleUpload(e.target.files?.[0])}
					/>
					<Button
						variant="outline"
						onClick={() => fileRef.current?.click()}
						disabled={restoring}
					>
						Restore dari file
					</Button>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Daftar Backup</CardTitle>
					<CardDescription>
						{rows.length} backup tersimpan, terbaru di atas.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{rows.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-muted-foreground">
										<th className="py-2 font-medium">Waktu</th>
										<th className="py-2 font-medium">Jenis</th>
										<th className="py-2 text-right font-medium">Ukuran</th>
										<th className="py-2 text-right font-medium">Aksi</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((backup) => (
										<tr key={backup.id} className="border-b last:border-0">
											<td className="py-2 whitespace-nowrap">
												{new Date(backup.createdAt).toLocaleString("id-ID", {
													day: "2-digit",
													month: "2-digit",
													year: "numeric",
													hour: "2-digit",
													minute: "2-digit",
												})}
											</td>
											<td className="py-2">
												<Badge variant="secondary">
													{backup.kind === "AUTO" ? "Otomatis" : "Manual"}
												</Badge>
											</td>
											<td className="py-2 text-right">
												{Math.max(1, Math.round(backup.size / 1024))} KB
											</td>
											<td className="py-2">
												<div className="flex justify-end gap-2">
													<Button
														size="sm"
														variant="outline"
														onClick={() => downloadBackupFile(backup.id)}
													>
														Unduh
													</Button>
													<Button
														size="sm"
														variant="outline"
														onClick={() => handleRestore(backup.id)}
														disabled={restoring}
													>
														Restore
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
							Belum ada backup. Buat backup pertama sekarang.
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
