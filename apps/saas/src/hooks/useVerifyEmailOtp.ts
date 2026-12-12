"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { userQueryKey } from "@/hooks/useUser";
import { authClient } from "@repo/auth/client";
import { useRouter } from "next/navigation";

type VerifyEmailOtpInput = {
	email: string;
	otp: string;
};

export const useVerifyEmailOtp = () => {
	const queryClient = useQueryClient();
	const router = useRouter();

	return useMutation({
		mutationFn: async ({ email, otp }: VerifyEmailOtpInput) => {
			const result = await authClient.signIn.emailOtp({
				email,
				otp,
				name: email.split("@")[0],
				callbackURL: "/dashboard",
			});
			if (result.error) {
				throw new Error(result.error.message ?? "Invalid code");
			}
			return result.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: userQueryKey });
			// redirect() throws NEXT_REDIRECT, which TanStack swallows here.
			router.push("/dashboard");
		},
	});
};
