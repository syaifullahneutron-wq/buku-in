"use client";

import { useQuery } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import { UserIdInputData } from "@repo/validations/admin";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";

export const userIdQueryKey = ["userId"] as const;

export const useGetUserById = (userId: UserIdInputData) => {
	return useQuery({
		queryKey: [...userIdQueryKey, userId.userId],
		queryFn: () =>
			handle<UserProfile>(
				api.admin.users[":userId"].$get({
					param: { userId: userId.userId },
				}),
			),
	});
};
