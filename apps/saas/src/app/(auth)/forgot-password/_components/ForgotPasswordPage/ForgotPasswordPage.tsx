"use client";

import { useState } from "react";
import Link from "next/link";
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

/** PRD 4.A: email is the recovery channel for a forgotten password. */
export function ForgotPasswordPage() {
	const [email, setEmail] = useState("");
	const [pending, setPending] = useState(false);
	const [sent, setSent] = useState(false);

	async function submit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setPending(true);
		try {
			const result = await authClient.requestPasswordReset({
				email,
				redirectTo: `${window.location.origin}/reset-password`,
			});
			if (result.error) {
				throw new Error(result.error.message ?? "Gagal mengirim email");
			}
			setSent(true);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal mengirim email");
		} finally {
			setPending(false);
		}
	}

	return (
		<div className="flex min-h-svh items-center justify-center bg-linear-to-br from-background to-muted/50 p-6">
			<Card className="w-full max-w-md">
				<CardHeader>
					<BukuInLogo className="mb-2 h-8 w-auto text-emerald-600" />
					<CardTitle>Lupa Kata Sandi</CardTitle>
					<CardDescription>
						Masukkan email akun. Kami kirim tautan untuk mengatur kata sandi
						baru.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-4">
					{sent ? (
						<p className="text-sm">
							Jika email itu terdaftar, tautan pengaturan kata sandi sudah
							dikirim. Periksa kotak masuk dan folder spam.
						</p>
					) : (
						<form onSubmit={submit} className="flex flex-col gap-4">
							<div className="flex flex-col gap-2">
								<Label htmlFor="email">Email</Label>
								<Input
									id="email"
									type="email"
									autoComplete="email"
									placeholder="nama@toko.com"
									value={email}
									disabled={pending}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</div>
							<Button type="submit" disabled={pending}>
								{pending ? "Mengirim..." : "Kirim Tautan"}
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