"use client";

import { useQuery } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type { UserSearchResult } from "@/app/(dashboard)/admin/_types/admin.types";

export const searchUsersQueryKey = (email: string) =>
	["search-users", email] as const;

export function useSearchUsers(email: string, enabled: boolean = false) {
	return useQuery({
		queryKey: searchUsersQueryKey(email),
		queryFn: () =>
			handle<UserSearchResult[]>(
				api.admin.users.search.$get({ query: { email } }),
			),
		enabled: enabled && email.length > 0,
	});
}
