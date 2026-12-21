"use client";

import type { SocialProviderId } from "@repo/auth/providers";
import { SignUpForm } from "@/components/auth/SignUpForm/SignUpForm";
import { BukuInLogo } from "@repo/ui/logo";
import Link from "next/link";
import { useTranslations } from "next-intl";

type SignUpPageProps = {
	providers: SocialProviderId[];
};

export function SignUpPage({ providers }: SignUpPageProps) {
	const t = useTranslations("auth");

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-linear-to-br from-background to-muted/50 p-6 md:p-10">
			<div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border bg-card p-8 shadow-sm">
				<Link
					className="flex items-center gap-2 self-center font-medium transition-colors hover:text-primary"
					href="/dashboard"
				>
					<BukuInLogo className="h-8 w-auto text-emerald-600" />
					<span className="text-lg font-semibold">{t("brand")}</span>
				</Link>
				<SignUpForm providers={providers} />
			</div>
		</div>
	);
}
