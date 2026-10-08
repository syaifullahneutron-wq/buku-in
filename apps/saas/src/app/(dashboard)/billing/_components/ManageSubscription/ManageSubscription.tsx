"use client";
import { useState } from "react";
import { Button } from "@repo/ui/button";
import { ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, handle } from "@/lib/api";
import { useTranslations } from "next-intl";

export function ManageSubscription() {
	const t = useTranslations();
	const [isOpeningPortal, setIsOpeningPortal] = useState(false);
	const [isCanceling, setIsCanceling] = useState(false);

	const handleManageSubscription = async () => {
		setIsOpeningPortal(true);
		try {
			const result = await handle<{ message: string }>(
				api.billing.portal.$post(),
			);
			toast.success(result.message || t("toasts.portalSent"));
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: t("toasts.portalFailed"),
			);
		} finally {
			setIsOpeningPortal(false);
		}
	};

	const handleCancel = async () => {
		setIsCanceling(true);
		try {
			await handle(api.billing.cancel.$post());
			toast.success(t("toasts.subscriptionCanceled"));
			window.location.reload();
		} catch (error) {
			toast.error(
				error instanceof Error
					? error.message
					: t("toasts.cancelFailed"),
			);
		} finally {
			setIsCanceling(false);
		}
	};

	return (
		<div className="flex flex-wrap gap-2">
			<Button
				variant="default"
				onClick={handleManageSubscription}
				disabled={isOpeningPortal || isCanceling}
				className="font-medium border-border/50"
			>
				{isOpeningPortal ? (
					<Loader2 className="animate-spin" />
				) : (
					<ExternalLink />
				)}
				{t("billing.manage")}
			</Button>
			<Button
				variant="outline"
				className="bg-destructive text-white hover:bg-destructive/90"
				onClick={handleCancel}
				disabled={isOpeningPortal || isCanceling}
			>
				{isCanceling ? <Loader2 className="animate-spin" /> : null}
				{t("billing.cancel")}
			</Button>
		</div>
	);
}
