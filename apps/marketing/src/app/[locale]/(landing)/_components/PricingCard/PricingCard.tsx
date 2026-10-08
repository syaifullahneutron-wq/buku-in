"use client";

import { cn } from "@repo/ui/cn";

import type { SubscriptionPlan } from "@repo/payments/plans";

import { Badge } from "@repo/ui/badge";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Feature } from "@repo/ui/feature";
import { clientEnv } from "@repo/env/client";
import { useLocale, useTranslations } from "next-intl";

type PricingCardProps = {
	subscriptionPlan: SubscriptionPlan;
	isYearlyChecked: boolean;
	hideButtons?: boolean;
};

export function PricingCard({
	subscriptionPlan,
	isYearlyChecked,
	hideButtons,
}: PricingCardProps) {
	const t = useTranslations();
	const locale = useLocale();
	const signUpHref = `${clientEnv.NEXT_PUBLIC_SAAS_URL}/sign-up?locale=${locale}`;

	const { color, buttonClassName, features, price, name } = subscriptionPlan;

	const isPopular = subscriptionPlan.name === "STARTER";

	const activePrice = isYearlyChecked ? price.yearly : price.monthly;
	const planKey = `plans.${name}` as const;

	return (
		<Card
			className={cn(
				"relative w-full max-w-90 gap-6 rounded-3xl border-border/60 p-2 transition-transform",
				{
					"z-10 border-2 border-primary shadow-lg shadow-primary/10 lg:scale-105":
						isPopular,
				},
			)}
		>
			<CardHeader
				className={cn("pt-4", { "border-b pb-6": hideButtons })}
			>
				{isPopular && (
					<Badge className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-4 py-1 text-xs">
						{t("pricing.popular")}
					</Badge>
				)}
				<CardTitle>
					<section className="flex items-center gap-2">
						<div className={cn("size-2.5 rounded-full", color)} />
						<h2 className="text-xl font-semibold md:text-2xl">
							{t(`${planKey}.name`)}
						</h2>
					</section>
				</CardTitle>
				<section className="space-y-4">
					<p className="text-muted-foreground">
						{t(`${planKey}.tagline`)}
					</p>
					<section className="my-2">
						<p className="text-4xl font-semibold tracking-tight md:text-5xl">
							Rp {activePrice.toLocaleString()}
							<span className="text-base font-normal text-muted-foreground">
								{" "}
								{t("pricing.perMonth")}
							</span>
						</p>
					</section>
					<p className="text-sm text-muted-foreground">
						{isYearlyChecked
							? t("pricing.billedYearly")
							: t("pricing.billedMonthly")}
					</p>
				</section>
			</CardHeader>
			{!hideButtons && (
				<CardContent className="border-y py-6">
					<Button
						asChild
						className={cn("rounded-full", buttonClassName)}
					>
						<a href={signUpHref}>{t("pricing.tryFree")}</a>
					</Button>
				</CardContent>
			)}
			<CardFooter className="flex flex-col items-start gap-3 pb-4">
				<p className="text-sm font-semibold">{t("pricing.included")}</p>
				{features.map((feature) => (
					<Feature
						key={feature.id}
						included={feature.included}
						name={t(`${planKey}.features.${feature.id}`)}
					/>
				))}
			</CardFooter>
		</Card>
	);
}
