"use client";

import type { ReactNode } from "react";
import { captureEvent } from "@repo/analytics/client";
import type { SocialProviderId } from "@repo/auth/providers";
import { Button } from "@repo/ui/button";
import { useSocialSignIn } from "@/hooks/useSocialSignIn";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

type AuthFormMode = "sign-in" | "sign-up";

type SocialAuthButtonsProps = {
	mode: AuthFormMode;
	providers: SocialProviderId[];
};

function AppleIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			className="size-5 dark:brightness-125"
			aria-hidden
		>
			<path
				fill="currentColor"
				d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11"
			/>
		</svg>
	);
}

function GoogleIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 48 48"
			className="size-5 dark:brightness-125"
			aria-hidden
		>
			<path
				fill="#FFC107"
				d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917"
			/>
			<path
				fill="#FF3D00"
				d="m6.306 14.691 6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691"
			/>
			<path
				fill="#4CAF50"
				d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238a11.9 11.9 0 0 1-7.22 2.43c-5.201 0-9.618-3.317-11.282-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44"
			/>
			<path
				fill="#1976D2"
				d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917"
			/>
		</svg>
	);
}

function GitHubIcon() {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			fill="none"
			viewBox="0 0 24 24"
			className="size-5 dark:brightness-125"
			aria-hidden
		>
			<path
				fill="currentColor"
				d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"
			/>
		</svg>
	);
}

const PROVIDER_META: Record<
	SocialProviderId,
	{ labelKey: "apple" | "google" | "github"; icon: ReactNode }
> = {
	apple: { labelKey: "apple", icon: <AppleIcon /> },
	google: { labelKey: "google", icon: <GoogleIcon /> },
	github: { labelKey: "github", icon: <GitHubIcon /> },
};

export function SocialAuthButtons({
	mode,
	providers,
}: SocialAuthButtonsProps) {
	const t = useTranslations("auth");
	const { mutateAsync, isPending } = useSocialSignIn();

	if (providers.length === 0) {
		return null;
	}

	return (
		<div className="flex flex-wrap gap-2">
			{providers.map((provider) => {
				const meta = PROVIDER_META[provider];
				return (
					<Button
						key={provider}
						type="button"
						variant="outline"
						className="relative h-11 flex-1 gap-2 px-6 capitalize shadow-xs"
						disabled={isPending}
						onClick={async () => {
							try {
								captureEvent(
									mode === "sign-in"
										? "user_signed_in"
										: "user_signed_up",
									{ method: provider },
								);
								await mutateAsync(provider);
							} catch (error) {
								toast.error(
									t("genericError", {
										message:
											error instanceof Error
												? error.message
												: "Unknown error",
									}),
								);
							}
						}}
					>
						{meta.icon}
						<span className="leading-none capitalize">
							{t(meta.labelKey)}
						</span>
					</Button>
				);
			})}
		</div>
	);
}
