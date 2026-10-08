"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAdminContext } from "@/app/(dashboard)/admin/_contexts/adminContext";
import { api, handle } from "@/lib/api";
import type { PaginatedUsers } from "@/app/(dashboard)/admin/_types/admin.types";

export const usersQueryKey = (page: number, limit: number) =>
	["users", page, limit] as const;

type UseUsersProps = {
	initialData?: PaginatedUsers;
};

export function useUsers({ initialData }: UseUsersProps = {}) {
	const { pagination } = useAdminContext();
	const page = pagination.pageIndex + 1;
	const limit = pagination.pageSize;

	const query = useQuery({
		queryKey: usersQueryKey(page, limit),
		queryFn: () =>
			handle<PaginatedUsers>(
				api.admin.users.$get({
					query: { page: String(page), limit: String(limit) },
				}),
			),
		placeholderData: keepPreviousData,
		initialData:
			pagination.pageIndex === 0 && pagination.pageSize === 10
				? initialData
				: undefined,
	});

	return {
		...query,
		users: query.data?.users ?? [],
		pagination: query.data?.pagination,
	};
}
