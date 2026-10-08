"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKey } from "@/hooks/useUser";
import { authClient } from "@repo/auth/client";
import type { SocialProviderId } from "@repo/auth/providers";

export const useSocialSignIn = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (provider: SocialProviderId) =>
			authClient.signIn.social({
				provider,
				callbackURL: "/dashboard",
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });
		},
	});
};
