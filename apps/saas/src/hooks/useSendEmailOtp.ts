"use client";

import { useMutation } from "@tanstack/react-query";

import { authClient } from "@repo/auth/client";

export const useSendEmailOtp = () => {
	return useMutation({
		mutationFn: async (email: string) => {
			const result = await authClient.emailOtp.sendVerificationOtp({
				email,
				type: "sign-in",
			});
			if (result.error) {
				throw new Error(result.error.message ?? "Failed to send code");
			}
			return result.data;
		},
	});
};
