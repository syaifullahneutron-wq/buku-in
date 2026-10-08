"use client";

import type { SocialProviderId } from "@repo/auth/providers";
import { SignInForm } from "@/components/auth/SignInForm/SignInForm";
import { clientEnv } from "@repo/env/client";
import { Rocket } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

type SignInPageProps = {
	providers: SocialProviderId[];
};

export function SignInPage({ providers }: SignInPageProps) {
	const t = useTranslations("auth");
	const locale = useLocale();

	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-linear-to-br from-background to-muted/50 p-6 md:p-10">
			<div className="flex w-full max-w-md flex-col gap-6">
				<Link
					className="flex items-center gap-2 self-center font-medium transition-colors hover:text-primary"
					href={`${clientEnv.NEXT_PUBLIC_MARKETING_URL}/${locale}`}
				>
					<div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
						<Rocket className="size-5" />
					</div>
					<span className="text-lg font-semibold">{t("brand")}</span>
				</Link>
				<SignInForm providers={providers} />
			</div>
		</div>
	);
}
