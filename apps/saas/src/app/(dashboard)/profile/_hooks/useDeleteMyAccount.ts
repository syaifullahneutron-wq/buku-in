"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { userQueryKey } from "@/hooks/useUser";
import { toast } from "sonner";
import { DeleteUserFormData } from "@repo/validations/profile";
import { useTranslations } from "next-intl";

export const useDeleteMyAccount = () => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: DeleteUserFormData) =>
			handle(api.me.$delete({ json: data })),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });
			toast.success(t("accountDeleted"));
		},
		onError: () => {
			toast.error(t("accountDeleteFailed"));
		},
	});
};
