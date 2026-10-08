"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { OnboardingData } from "@repo/validations/onboarding";
import { userQueryKey } from "@/hooks/useUser";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

export const useFinishOnboarding = () => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();
	const router = useRouter();

	return useMutation({
		mutationFn: (data: OnboardingData) =>
			handle<{ success: true; checkoutUrl: string }>(
				api.onboarding.$post({ json: data }),
			),
		onSuccess: (result) => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });

			if (result.checkoutUrl) {
				toast.success(t("redirectingPayment"));
				window.location.href = result.checkoutUrl;
			} else {
				toast.success(t("onboardingDone"));
				router.push("/dashboard");
			}
		},
		onError: (error: Error) => {
			toast.error(error.message || t("onboardingFailed"));
		},
	});
};
