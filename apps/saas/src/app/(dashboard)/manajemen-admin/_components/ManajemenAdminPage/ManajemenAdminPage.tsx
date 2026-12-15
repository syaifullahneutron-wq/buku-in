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
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import { Switch } from "@repo/ui/switch";
import { toast } from "sonner";
import {
	useAdmins,
	useCreateAdmin,
	useLoginFailures,
	useLoginSessions,
	useRemoveAdminAccess,
	useResendAdminInvite,
	useSetAdminActive,
} from "@/hooks/useBusinessSettings";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatDate } from "@/lib/format";

// PRD 4.B: the invitation link stays valid for 7 days.
const INVITE_TTL_MS = 7 * 86_400_000;

function inviteStatus(admin: {
	invitedAt?: string | null;
	inviteAcceptedAt?: string | null;
}) {
	if (admin.inviteAcceptedAt) return { label: "Aktif", expired: false };
	if (!admin.invitedAt) return null;
	const expired =
		Date.now() - new Date(admin.invitedAt).getTime() > INVITE_TTL_MS;
	return {
		label: expired ? "Undangan kedaluwarsa" : "Menunggu konfirmasi",
		expired,
	};
}

function describeClient(userAgent: string | null) {
	if (!userAgent) return "Tidak diketahui";
	const browser = /Edg\//.test(userAgent)
		? "Edge"
		: /Chrome\//.test(userAgent)
			? "Chrome"
			: /Firefox\//.test(userAgent)
				? "Firefox"
				: /Safari\//.test(userAgent)
					? "Safari"
					: "Browser lain";
	const os = /Windows/.test(userAgent)
		? "Windows"
		: /Android/.test(userAgent)
			? "Android"
			: /iPhone|iPad/.test(userAgent)
				? "iOS"
				: /Mac OS X/.test(userAgent)
					? "macOS"
					: /Linux/.test(userAgent)
						? "Linux"
						: "OS lain";
	return `${browser} · ${os}`;
}

export function ManajemenAdminPage() {
	const { user, isLoading } = useUser();
	const hydrated = useHydrated();
	const isOwner = user?.user.appRole === "OWNER";
	const { data: admins } = useAdmins();
	const { data: sessions } = useLoginSessions();
	const { data: failures } = useLoginFailures();
	const createAdmin = useCreateAdmin();
	const setActive = useSetAdminActive();
	const resendInvite = useResendAdminInvite();
	const removeAccess = useRemoveAdminAccess();
	const [removing, setRemoving] = useState<{ id: string; name: string } | null>(
		null,
	);

	async function confirmRemove() {
		if (!removing) return;
		try {
			await removeAccess.mutateAsync(removing.id);
			toast.success("Akses admin dihapus");
			setRemoving(null);
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Gagal menghapus akses",
			);
		}
	}

	const [name, setName] = useState("");
	const [username, setUsername] = useState("");
	const [email, setEmail] = useState("");

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		try {
			const result = (await createAdmin.mutateAsync({
				name,
				username,
				email,
			})) as { invited?: boolean };
			toast.success(
				result?.invited === false
					? "Admin dibuat, tetapi email undangan gagal dikirim"
					: "Admin dibuat, undangan dikirim ke emailnya",
			);
			setName("");
			setUsername("");
			setEmail("");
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
							Undangan berisi tautan untuk mengatur kata sandi sendiri.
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
								<Label>Email</Label>
								<Input
									type="email"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</div>
							<Button type="submit" disabled={createAdmin.isPending}>
								{createAdmin.isPending ? "Menyimpan..." : "Buat & Kirim Undangan"}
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
											<div className="flex flex-wrap items-center gap-2">
												<p className="truncate font-medium">{admin.name}</p>
												<Badge
													variant={admin.isBanned ? "secondary" : "default"}
												>
													{admin.isBanned ? "Nonaktif" : "Aktif"}
												</Badge>
												{(() => {
													const invite = inviteStatus(admin);
													if (!invite || admin.isBanned) return null;
													return (
														<Badge
															variant={
																invite.expired ? "destructive" : "outline"
															}
														>
															{invite.label}
														</Badge>
													);
												})()}
											</div>
											<p className="text-xs text-muted-foreground">
												{admin.username ?? admin.email} ·{" "}
												{formatDate(admin.createdAt)}
											</p>
										</div>
										<div className="flex items-center gap-2">
											{!admin.inviteAcceptedAt && (
												<Button
													size="sm"
													variant="outline"
													disabled={resendInvite.isPending}
													onClick={() => resendInvite.mutate(admin.id)}
												>
													Kirim Ulang Undangan
												</Button>
											)}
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
											<Button
												size="sm"
												variant="ghost"
												className="text-destructive"
												onClick={() =>
													setRemoving({ id: admin.id, name: admin.name })
												}
											>
												Hapus Akses
											</Button>
										</div>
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

			<Card>
				<CardHeader>
					<CardTitle>Riwayat Login</CardTitle>
					<CardDescription>
						100 sesi terakhir Owner dan admin, lengkap dengan perangkat dan
						waktu berakhirnya sesi.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{sessions && sessions.length > 0 ? (
						<div className="overflow-x-auto">
							<table className="w-full text-sm">
								<thead>
									<tr className="border-b text-left text-xs uppercase text-muted-foreground">
										<th className="py-2 pr-4 font-medium">Pengguna</th>
										<th className="py-2 pr-4 font-medium">Role</th>
										<th className="py-2 pr-4 font-medium">Perangkat</th>
										<th className="py-2 pr-4 font-medium">Login</th>
										<th className="py-2 pr-4 font-medium">Terakhir Aktif</th>
										<th className="py-2 font-medium">Sesi Berakhir</th>
									</tr>
								</thead>
								<tbody className="divide-y">
									{sessions.map((session) => (
										<tr key={session.id}>
											<td className="py-2 pr-4">
												<p className="font-medium">
													{session.user?.name ?? "-"}
												</p>
												<p className="text-xs text-muted-foreground">
													{session.user?.username ??
														session.user?.email ??
														"-"}
												</p>
											</td>
											<td className="py-2 pr-4">
												<Badge variant="secondary">
													{session.user?.appRole ===
													"OWNER"
														? "Owner"
														: "Admin"}
												</Badge>
											</td>
											<td className="py-2 pr-4">
												{describeClient(session.userAgent)}
											</td>
											<td className="py-2 pr-4">
												{formatDate(session.createdAt)}
											</td>
											<td className="py-2 pr-4">
												{formatDate(session.updatedAt)}
											</td>
											<td className="py-2">
												{new Date(session.expiresAt) >
												new Date()
													? "Masih aktif"
													: formatDate(session.expiresAt)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Belum ada riwayat login.
						</p>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Percobaan Login Gagal</CardTitle>
					<CardDescription>
						20 percobaan terakhir. Akun terkunci 15 menit setelah 5 kali gagal.
					</CardDescription>
				</CardHeader>
				<CardContent>
					{failures && failures.length > 0 ? (
						<ul className="divide-y text-sm">
							{failures.map((failure) => (
								<li
									key={failure.id}
									className="flex flex-wrap items-center justify-between gap-2 py-2"
								>
									<span className="font-medium">{failure.email}</span>
									<span className="text-xs text-muted-foreground">
										{describeClient(failure.userAgent)} ·{" "}
										{formatDate(failure.createdAt)}
									</span>
								</li>
							))}
						</ul>
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Tidak ada percobaan login gagal.
						</p>
					)}
				</CardContent>
			</Card>

			<Dialog
				open={Boolean(removing)}
				onOpenChange={(open) => !open && setRemoving(null)}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Hapus akses {removing?.name}?</DialogTitle>
						<DialogDescription>
							Akun langsung keluar dari semua perangkat dan tidak bisa login
							lagi. Riwayat transaksi dan audit log tetap tersimpan.
						</DialogDescription>
					</DialogHeader>
					<DialogFooter>
						<DialogClose asChild>
							<Button variant="outline" disabled={removeAccess.isPending}>
								Batal
							</Button>
						</DialogClose>
						<Button
							variant="destructive"
							disabled={removeAccess.isPending}
							onClick={confirmRemove}
						>
							{removeAccess.isPending ? "Menghapus..." : "Hapus Akses"}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</section>
	);
}
