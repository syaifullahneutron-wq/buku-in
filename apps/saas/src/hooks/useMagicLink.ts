"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKey } from "@/hooks/useUser";
import { authClient } from "@repo/auth/client";

export const useMagicLink = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (email: string) =>
			authClient.signIn.magicLink({
				email,
				name: email.split("@")[0],
				callbackURL: `/dashboard`,
			}),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });
		},
	});
};
