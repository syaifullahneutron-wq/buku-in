"use client";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { ManageSubscription } from "../ManageSubscription/ManageSubscription";
import { SubscriptionRequired } from "../SubscriptionRequired/SubscriptionRequired";
import type { SubscriptionDetailsResult } from "@repo/validations/subscription";
import { useTranslations } from "next-intl";

type BillingPageProps = {
	subscriptionDetails: SubscriptionDetailsResult;
};

export function BillingPage({ subscriptionDetails }: BillingPageProps) {
	const t = useTranslations("billing");
	const hasActiveSubscription =
		subscriptionDetails.hasSubscription &&
		Boolean(subscriptionDetails.subscription) &&
		!subscriptionDetails.errorType;

	return (
		<div className="flex flex-col gap-2">
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("title")}
			</h1>
			<div className="px-4 space-y-4 h-screen">
				<div className="relative h-full w-full">
					{!hasActiveSubscription ? (
						<SubscriptionRequired />
					) : (
						<Card className="">
							<CardHeader>
								<CardTitle>{t("detailsTitle")}</CardTitle>
								<CardDescription>
									{t("detailsDescription")}
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid grid-cols-2 gap-4">
									<div>
										<p className="text-sm font-semibold text-muted-foreground">
											{t("status")}
										</p>
										<p className="text-md capitalize">
											{
												subscriptionDetails.subscription
													?.status
											}
										</p>
									</div>
									<div>
										<p className="text-sm font-semibold text-muted-foreground">
											{t("amount")}
										</p>
										<p className="text-md">
											{subscriptionDetails.subscription?.currency.toUpperCase()}{" "}
											{subscriptionDetails.subscription?.amount.toLocaleString()}
										</p>
									</div>
									<div>
										<p className="text-sm font-semibold text-muted-foreground">
											{t("interval")}
										</p>
										<p className="text-md capitalize">
											{
												subscriptionDetails.subscription
													?.recurringInterval
											}
										</p>
									</div>
									<div>
										<p className="text-sm font-semibold text-muted-foreground">
											{t("periodEnd")}
										</p>
										<p className="text-md">
											{subscriptionDetails.subscription
												? new Date(
														subscriptionDetails
															.subscription
															.currentPeriodEnd,
													).toLocaleDateString()
												: null}
										</p>
									</div>
								</div>
								{subscriptionDetails.subscription
									?.cancelAtPeriodEnd && (
									<div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
										<p className="text-sm text-yellow-800">
											{t("cancelNotice")}
										</p>
									</div>
								)}
								<ManageSubscription />
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}
