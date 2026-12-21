"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { BukuInLogo } from "@repo/ui/logo";
import { Label } from "@repo/ui/label";
import { authClient } from "@repo/auth/client";
import { toast } from "sonner";

/** PRD 4.A: the emailed token lets the Owner/Admin set a new password. */
export function ResetPasswordPage({ token }: { token: string }) {
	const router = useRouter();
	const [password, setPassword] = useState("");
	const [confirm, setConfirm] = useState("");
	const [pending, setPending] = useState(false);

	async function submit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (password.length < 8) {
			toast.error("Kata sandi minimal 8 karakter");
			return;
		}
		if (password !== confirm) {
			toast.error("Konfirmasi kata sandi tidak sama");
			return;
		}
		setPending(true);
		try {
			const result = await authClient.resetPassword({ newPassword: password, token });
			if (result.error) {
				throw new Error(result.error.message ?? "Gagal menyimpan kata sandi");
			}
			toast.success("Kata sandi tersimpan, silakan masuk");
			router.push("/sign-in");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Gagal menyimpan kata sandi",
			);
		} finally {
			setPending(false);
		}
	}

	return (
		<div className="flex min-h-svh items-center justify-center bg-linear-to-br from-background to-muted/50 p-6">
			<Card className="w-full max-w-md">
				<CardHeader>
					<BukuInLogo className="mb-2 h-9 w-auto text-emerald-600" />
					<CardTitle>Atur Kata Sandi</CardTitle>
					<CardDescription>
						Buat kata sandi baru untuk akun BUKU-IN Anda.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					{!token ? (
						<p className="text-sm">
							Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru dari
							Owner atau halaman lupa kata sandi.
						</p>
					) : (
						<form onSubmit={submit} className="flex flex-col gap-4">
							<div className="flex flex-col gap-2">
								<Label htmlFor="new-password">Kata sandi baru</Label>
								<Input
									id="new-password"
									type="password"
									autoComplete="new-password"
									value={password}
									disabled={pending}
									onChange={(e) => setPassword(e.target.value)}
									required
								/>
							</div>
							<div className="flex flex-col gap-2">
								<Label htmlFor="confirm-password">Ulangi kata sandi</Label>
								<Input
									id="confirm-password"
									type="password"
									autoComplete="new-password"
									value={confirm}
									disabled={pending}
									onChange={(e) => setConfirm(e.target.value)}
									required
								/>
							</div>
							<Button type="submit" disabled={pending}>
								{pending ? "Menyimpan..." : "Simpan Kata Sandi"}
							</Button>
						</form>
					)}
					<Link
						href="/sign-in"
						className="text-sm text-muted-foreground underline-offset-4 hover:underline"
					>
						Kembali ke halaman masuk
					</Link>
				</CardContent>
			</Card>
		</div>
	);
}