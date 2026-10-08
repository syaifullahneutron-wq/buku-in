"use client";
import { useState } from "react";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardHeader,
	CardTitle,
	CardDescription,
	CardContent,
} from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { useUserContext } from "@/providers/userContext";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
	SUBSCRIPTION_PLANS,
	SubscriptionPlanInterval,
	SubscriptionPlanName,
} from "@repo/payments/plans";
import { api, handle } from "@/lib/api";
import { errorLogging } from "@repo/monitoring";
import { useTranslations } from "next-intl";

export function SubscriptionRequired() {
	const t = useTranslations();
	const router = useRouter();
	const { user } = useUserContext();
	const [mobile, setMobile] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	const defaultPlan = SUBSCRIPTION_PLANS[0];

	const handleCheckout = async () => {
		if (!user) {
			router.push("/sign-in");
			return;
		}

		const resolvedMobile =
			mobile.trim() ||
			(user.user as { mobile?: string | null }).mobile ||
			"";

		if (!resolvedMobile) {
			toast.error(t("billing.mobileRequired"));
			return;
		}

		setIsLoading(true);
		try {
			const result = await handle<{ checkoutUrl: string }>(
				api.billing.checkout.$post({
					json: {
						mobile: resolvedMobile,
						plan: defaultPlan.name as SubscriptionPlanName,
						interval: SubscriptionPlanInterval.MONTHLY,
					},
				}),
			);
			toast.success(t("billing.redirecting"));
			window.location.href = result.checkoutUrl;
		} catch (error) {
			errorLogging({
				component: "SubscriptionRequired",
				error,
				context: {
					user: user.user.id,
				},
			});
			toast.error(
				error instanceof Error
					? error.message
					: t("toasts.checkoutFailed")
			);
		} finally {
			setIsLoading(false);
		}
	};

	const hasStoredMobile = Boolean(
		(user?.user as { mobile?: string | null } | undefined)?.mobile
	);

	return (
		<>
			<div className="absolute inset-0 z-10 top-0 left-0 right-0 bottom-0 rounded-lg flex items-center justify-center">
				<div className="bg-card p-8 rounded-lg shadow-lg text-center max-w-md space-y-4">
					<h3 className="text-xl font-semibold">
						{t("billing.requiredTitle")}
					</h3>
					<p className="text-muted-foreground">
						{t("billing.requiredBody")}
					</p>
					{!hasStoredMobile && (
						<div className="text-left space-y-2">
							<Label htmlFor="billing-mobile">
								{t("onboarding.mobileLabel")}
							</Label>
							<Input
								id="billing-mobile"
								type="tel"
								placeholder={t("onboarding.mobilePlaceholder")}
								value={mobile}
								onChange={(e) => setMobile(e.target.value)}
							/>
						</div>
					)}
					<Button onClick={handleCheckout} disabled={isLoading}>
						{isLoading
							? t("billing.checkingOut")
							: t("billing.checkout")}
					</Button>
				</div>
			</div>
			<div className="blur-sm pointer-events-none">
				<Card>
					<CardHeader>
						<CardTitle>{t("billing.paymentManagement")}</CardTitle>
						<CardDescription>
							{t("billing.paymentManagementHint")}
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div>
								<p className="text-sm font-medium text-muted-foreground">
									{t("billing.currentPlan")}
								</p>
								<p className="text-md">{t("billing.dummyPlan")}</p>
							</div>
							<div>
								<p className="text-sm font-medium text-muted-foreground">
									{t("billing.billingStatus")}
								</p>
								<p className="text-md">{t("billing.active")}</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</>
	);
}
