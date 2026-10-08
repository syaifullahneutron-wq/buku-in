"use client";
import { useQuery } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type { SubscriptionDetailsResult } from "@repo/validations/subscription";

export const subscriptionDetailsQueryKey = ["subscriptionDetails"] as const;

export const useGetSubscriptionDetails = () => {
	return useQuery({
		queryKey: subscriptionDetailsQueryKey,
		queryFn: () =>
			handle<SubscriptionDetailsResult>(api.billing.subscription.$get()),
		staleTime: 1000 * 60 * 5,
		gcTime: 1000 * 60 * 10,
	});
};
