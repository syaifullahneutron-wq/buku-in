"use client";

import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { authClient } from "@repo/auth/client";
import { usernamePasswordSchema, type UsernamePasswordData } from "@repo/validations/auth";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function SignInPasswordForm() {
	const router = useRouter();
	const [form, setForm] = useState<UsernamePasswordData>({
		username: "",
		password: "",
	});
	const [isPending, setIsPending] = useState(false);

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const parsed = usernamePasswordSchema.safeParse(form);
		if (!parsed.success) {
			toast.error(parsed.error.issues[0]?.message ?? "Data tidak valid");
			return;
		}
		setIsPending(true);
		try {
			// The shop owner signs in with the email they know; admins may use a
			// username. Pick the endpoint from the shape of what was typed.
			const isEmail = parsed.data.username.includes("@");
			const result = isEmail
				? await authClient.signIn.email({
						email: parsed.data.username,
						password: parsed.data.password,
						callbackURL: "/dashboard",
					})
				: await authClient.signIn.username({
						username: parsed.data.username,
						password: parsed.data.password,
						callbackURL: "/dashboard",
					});
			if (result.error) {
				throw new Error(result.error.message ?? "Gagal masuk");
			}
			toast.success("Berhasil masuk");
			router.push("/dashboard");
			router.refresh();
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Username atau password salah",
			);
		} finally {
			setIsPending(false);
		}
	}

	return (
		<form onSubmit={onSubmit} className="flex flex-col gap-4">
			<div className="flex flex-col gap-2">
				<Label htmlFor="username">Email atau username</Label>
				<Input
					id="username"
					autoComplete="username"
					placeholder="nama@toko.com atau owner"
					value={form.username}
					disabled={isPending}
					onChange={(e) =>
						setForm((prev) => ({ ...prev, username: e.target.value }))
					}
				/>
			</div>
			<div className="flex flex-col gap-2">
				<Label htmlFor="password">Password</Label>
				<Input
					id="password"
					type="password"
					autoComplete="current-password"
					placeholder="••••••••"
					value={form.password}
					disabled={isPending}
					onChange={(e) =>
						setForm((prev) => ({ ...prev, password: e.target.value }))
					}
				/>
			</div>
			<Button type="submit" className="h-11 w-full" disabled={isPending}>
				{isPending ? (
					<>
						<Loader2 className="size-4 animate-spin" />
						Memproses...
					</>
				) : (
					"Masuk"
				)}
			</Button>
			<Link
				href="/forgot-password"
				className="self-end text-sm text-muted-foreground underline-offset-4 hover:underline"
			>
				Lupa kata sandi?
			</Link>
		</form>
	);
}
