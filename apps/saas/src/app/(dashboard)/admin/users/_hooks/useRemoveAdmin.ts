"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

type UseRemoveAdminProps = {
	userId: string;
	onSuccess?: () => void;
};

export const useRemoveAdmin = ({ userId, onSuccess }: UseRemoveAdminProps) => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () =>
			handle(
				api.admin.users[":userId"]["remove-admin"].$post({
					param: { userId },
				}),
			),
		onSuccess: () => {
			toast.success(t("removedAdmin"));
			queryClient.invalidateQueries({
				queryKey: ["users"],
			});
			onSuccess?.();
		},
		onError: (error: Error) => {
			toast.error(error.message || t("removeAdminFailed"));
		},
	});
};
