"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

type UseMakeAdminProps = {
	userId: string;
	onSuccess?: () => void;
};

export const useMakeAdmin = ({ userId, onSuccess }: UseMakeAdminProps) => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () =>
			handle(
				api.admin.users[":userId"]["make-admin"].$post({
					param: { userId },
				}),
			),
		onSuccess: () => {
			toast.success(t("madeAdmin"));
			queryClient.invalidateQueries({
				queryKey: ["users"],
			});
			onSuccess?.();
		},
		onError: (error: Error) => {
			toast.error(error.message || t("makeAdminFailed"));
		},
	});
};
