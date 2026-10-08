"use client";

import type { SocialProviderId } from "@repo/auth/providers";
import { AuthForm } from "@/components/auth/AuthForm/AuthForm";

type SignUpFormProps = {
	providers: SocialProviderId[];
	className?: string;
};

export function SignUpForm({ providers, className }: SignUpFormProps) {
	return (
		<AuthForm mode="sign-up" providers={providers} className={className} />
	);
}
