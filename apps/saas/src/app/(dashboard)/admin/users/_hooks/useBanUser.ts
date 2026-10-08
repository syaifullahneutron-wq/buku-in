"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { type BanSchema } from "@repo/validations/admin";
import { userQueryKey } from "@/hooks/useUser";
import { useTranslations } from "next-intl";

type UseBanUserProps = {
	userId: string;
	onSuccess?: () => void;
};

export const useBanUser = ({ userId, onSuccess }: UseBanUserProps) => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: BanSchema) =>
			handle(
				api.admin.users[":userId"].ban.$post({
					param: { userId },
					json: { reason: data.reason },
				}),
			),
		onSuccess: () => {
			toast.success(t("userBanned"));
			queryClient.invalidateQueries({
				queryKey: userQueryKey,
			});
			onSuccess?.();
		},
		onError: (error: Error) => {
			toast.error(error.message || t("banFailed"));
		},
	});
};
