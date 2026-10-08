"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { type UnbanSchema } from "@repo/validations/admin";
import { userQueryKey } from "@/hooks/useUser";
import { useTranslations } from "next-intl";

type UseUnbanUserProps = {
	userId: string;
	onSuccess?: () => void;
};

export const useUnbanUser = ({ userId, onSuccess }: UseUnbanUserProps) => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: UnbanSchema) =>
			handle(
				api.admin.users[":userId"].unban.$post({
					param: { userId },
					json: { reason: data.reason },
				}),
			),
		onSuccess: () => {
			toast.success(t("userUnbanned"));
			queryClient.invalidateQueries({ queryKey: userQueryKey });
			onSuccess?.();
		},
		onError: (error: Error) => {
			toast.error(error.message || t("unbanFailed"));
		},
	});
};
