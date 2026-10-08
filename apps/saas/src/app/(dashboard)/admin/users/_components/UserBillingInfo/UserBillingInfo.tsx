"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import {
	getSubscriptionPlanNameFromLookupKey,
	getSubscriptionPlanNameFromProductId,
	getSubscriptionPlanNameFromTierId,
} from "@repo/payments/plans";
import { useLocale, useTranslations } from "next-intl";

type UserBillingInfoProps = {
	subscription: NonNullable<UserProfile["subscription"]>;
};

export function UserBillingInfo({ subscription }: UserBillingInfoProps) {
	const t = useTranslations();
	const locale = useLocale();
	const subscriptionPlanName =
		(subscription.lookupKey
			? getSubscriptionPlanNameFromLookupKey(subscription.lookupKey)
			: null) ??
		(subscription.membershipTierId
			? getSubscriptionPlanNameFromTierId(subscription.membershipTierId)
			: null) ??
		getSubscriptionPlanNameFromProductId(subscription.productId);
	if (!subscriptionPlanName) {
		throw new Error("Subscription plan not found");
	}
	const dateOpts: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "long",
		day: "numeric",
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t("admin.billingInfo")}</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 sm:grid-cols-2">
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("admin.colStatus")}
					</p>
					<p className="text-sm">{subscription.status}</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("admin.product")}
					</p>
					<p className="text-sm">
						{t(`plans.${subscriptionPlanName}.name`)}
					</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("billing.amount")}
					</p>
					<p className="text-sm">
						{subscription.currency.toUpperCase()}{" "}
						{subscription.amount.toLocaleString()}
					</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("admin.periodStart")}
					</p>
					<p className="text-sm">
						{new Date(
							subscription.currentPeriodStart,
						).toLocaleDateString(locale, dateOpts)}
					</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("admin.periodEnd")}
					</p>
					<p className="text-sm">
						{new Date(
							subscription.currentPeriodEnd,
						).toLocaleDateString(locale, dateOpts)}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
