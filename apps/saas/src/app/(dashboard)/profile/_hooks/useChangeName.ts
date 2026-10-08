"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { toast } from "sonner";
import { userQueryKey } from "@/hooks/useUser";
import { ChangeNameData } from "@repo/validations/profile";
import { useTranslations } from "next-intl";

export const useChangeName = () => {
	const t = useTranslations("toasts");
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ChangeNameData) =>
			handle(api.me.name.$patch({ json: data })),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });
			toast.success(t("nameChanged"));
		},
		onError: () => {
			toast.error(t("nameFailed"));
		},
	});
};
