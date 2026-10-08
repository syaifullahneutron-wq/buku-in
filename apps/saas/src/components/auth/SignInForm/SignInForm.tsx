"use client";

import type { SocialProviderId } from "@repo/auth/providers";
import { AuthForm } from "@/components/auth/AuthForm/AuthForm";

type SignInFormProps = {
	providers: SocialProviderId[];
	className?: string;
};

export function SignInForm({ providers, className }: SignInFormProps) {
	return (
		<AuthForm mode="sign-in" providers={providers} className={className} />
	);
}
