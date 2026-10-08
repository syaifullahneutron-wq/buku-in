"use client";

import { useMutation } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import type { CreateFeedbackData } from "@repo/validations/feedback";
import { useTranslations } from "next-intl";

export const useCreateFeedback = () => {
	const t = useTranslations("feedback");

	return useMutation({
		mutationFn: (data: CreateFeedbackData) =>
			handle<{
				success: true;
				feedback: { id: string; type: string; createdAt: string };
			}>(api.feedback.$post({ json: data })),
		onSuccess: () => {
			toast.success(t("success"));
		},
		onError: (error) => {
			toast.error(
				error instanceof Error ? error.message : t("error"),
			);
		},
	});
};
