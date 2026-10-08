"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { captureEvent, resetUser } from "@repo/analytics/client";

import { api, handle } from "@/lib/api";
import { userQueryKey } from "@/hooks/useUser";

export const useSignOut = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => handle(api.me["sign-out"].$post()),
		onSuccess: () => {
			captureEvent("user_signed_out");
			resetUser();
			queryClient.invalidateQueries({ queryKey: userQueryKey });
		},
	});
};
