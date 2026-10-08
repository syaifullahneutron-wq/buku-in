"use client";

import { useCallback } from "react";

import { useUserContext } from "@/providers/userContext";
import { $Enums } from "@repo/database/enums";

export function useAuthorization() {
	const { user } = useUserContext();

	const checkAccess = useCallback(
		({ allowedRoles }: { allowedRoles: $Enums.Role[] }) => {
			return allowedRoles.includes(user?.user.role as $Enums.Role);
		},
		[user?.user.role],
	);

	return { checkAccess, role: user?.user.role };
}
