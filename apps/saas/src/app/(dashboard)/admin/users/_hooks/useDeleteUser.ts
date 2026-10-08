"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

type UseDeleteUserProps = {
	userId: string;
	onSuccess?: () => void;
};

export const useDeleteUser = ({ userId, onSuccess }: UseDeleteUserProps) => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () =>
			handle(
				api.admin.users[":userId"].delete.$post({
					param: { userId },
				}),
			),
		onSuccess: () => {
			toast.success(t("userDeleted"));
			queryClient.invalidateQueries({
				queryKey: ["users"],
			});
			onSuccess?.();
		},
		onError: (error: Error) => {
			toast.error(error.message || t("deleteUserFailed"));
		},
	});
};
