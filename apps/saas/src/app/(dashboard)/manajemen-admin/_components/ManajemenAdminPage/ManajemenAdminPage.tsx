"use client";

import { useState } from "react";
import { Badge } from "@repo/ui/badge";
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
import { Switch } from "@repo/ui/switch";
import { toast } from "sonner";
import {
	useAdmins,
	useCreateAdmin,
	useSetAdminActive,
} from "@/hooks/useBusinessSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatDate } from "@/lib/format";

export function ManajemenAdminPage() {
	const { user, isLoading } = useUser();
	const hydrated = useHydrated();
	const isOwner = user?.user.appRole === "OWNER";
	const { data: admins } = useAdmins();
	const createAdmin = useCreateAdmin();
	const setActive = useSetAdminActive();

	const [name, setName] = useState("");
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		try {
			await createAdmin.mutateAsync({ name, username, password });
			toast.success("Admin berhasil dibuat");
			setName("");
			setUsername("");
			setPassword("");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal membuat admin");
		}
	}

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">
					Manajemen Admin
				</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">
					Manajemen Admin
				</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">
					Manajemen Admin
				</h1>
				<p className="text-sm text-muted-foreground">
					Buat dan kelola akun admin toko.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Tambah Admin</CardTitle>
						<CardDescription>
							Admin dapat mencatat pemasukan, pengeluaran, dan melihat laporan.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={submit} className="flex flex-col gap-3">
							<div className="flex flex-col gap-1.5">
								<Label>Nama Lengkap</Label>
								<Input
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label>Username</Label>
								<Input
									value={username}
									onChange={(e) => setUsername(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label>Password</Label>
								<Input
									type="password"
									value={password}
									onChange={(e) => setPassword(e.target.value)}
								/>
							</div>
							<Button type="submit" disabled={createAdmin.isPending}>
								{createAdmin.isPending ? "Menyimpan..." : "Buat Admin"}
							</Button>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Daftar Admin</CardTitle>
						<CardDescription>
							Nonaktifkan akun tanpa menghapus riwayatnya.
						</CardDescription>
					</CardHeader>
					<CardContent>
						{admins && admins.length > 0 ? (
							<ul className="divide-y">
								{admins.map((admin) => (
									<li
										key={admin.id}
										className="flex items-center justify-between gap-3 py-3"
									>
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<p className="truncate font-medium">{admin.name}</p>
												<Badge
													variant={admin.isBanned ? "secondary" : "default"}
												>
													{admin.isBanned ? "Nonaktif" : "Aktif"}
												</Badge>
											</div>
											<p className="text-xs text-muted-foreground">
												{admin.username ?? admin.email} ·{" "}
												{formatDate(admin.createdAt)}
											</p>
										</div>
										<Switch
											checked={!admin.isBanned}
											disabled={setActive.isPending}
											onCheckedChange={(value) =>
												setActive.mutate({
													id: admin.id,
													isActive: value,
												})
											}
										/>
									</li>
								))}
							</ul>
						) : (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Belum ada admin.
							</p>
						)}
					</CardContent>
				</Card>
			</div>
		</section>
	);
}
