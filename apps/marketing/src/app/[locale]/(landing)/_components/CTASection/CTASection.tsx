import { ArrowRight } from "lucide-react";
import { Button } from "@repo/ui/button";
import { clientEnv } from "@repo/env/client";
import { getLocale, getTranslations } from "next-intl/server";
import { MotionReveal } from "../MotionReveal/MotionReveal";

type CTASectionProps = {
	title?: string;
	text?: string;
	buttonLabel?: string;
	href?: string;
	variant?: "default" | "closing";
};

export async function CTASection({
	title,
	text,
	buttonLabel,
	href,
	variant = "default",
}: CTASectionProps) {
	const namespace = variant === "closing" ? "ctaClosing" : "cta";
	const t = await getTranslations(namespace);
	const locale = await getLocale();
	const signUpHref =
		href ?? `${clientEnv.NEXT_PUBLIC_SAAS_URL}/sign-up?locale=${locale}`;

	return (
		<section
			id={variant === "closing" ? "cta-closing" : "cta"}
			className="relative overflow-hidden border-t border-white/10 bg-neutral-950 py-24 sm:py-32"
		>
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(0,113,227,0.25),transparent)]"
			/>

			<MotionReveal className="relative mx-auto flex max-w-2xl flex-col items-center gap-6 px-6 text-center">
				<h2 className="text-4xl font-semibold tracking-tight text-balance text-white sm:text-5xl md:text-6xl">
					{title ?? t("title")}
				</h2>

				<p className="max-w-xl text-lg text-white/60 text-balance md:text-xl">
					{text ?? t("text")}
				</p>

				<Button asChild size="lg" className="mt-4 h-12 rounded-full px-8">
					<a href={signUpHref}>
						{buttonLabel ?? t("buttonLabel")}
						<ArrowRight className="size-4" />
					</a>
				</Button>
			</MotionReveal>
		</section>
	);
}
