"use client";

import { useQuery } from "@tanstack/react-query";

import { api, handle } from "@/lib/api";
import type { SafeSession } from "@repo/validations/user";

export const userQueryKey = ["user"] as const;

export function useUser(initialData?: SafeSession | null) {
	const query = useQuery({
		queryKey: userQueryKey,
		queryFn: () => handle<SafeSession | null>(api.me.$get()),
		initialData: initialData === undefined ? undefined : initialData,
		retry: false,
		staleTime: 5 * 60 * 1000,
		gcTime: 10 * 60 * 1000,
		refetchOnWindowFocus: false,
		refetchOnMount: initialData === undefined,
		refetchOnReconnect: true,
	});

	return {
		user: query.data,
		isLoading: query.isLoading,
		error: query.error,
	};
}
