"use client";

import { useAuthorization } from "@/hooks/useAuthorization";
import { $Enums } from "@repo/database/enums";

type AuthorizationProps = {
	forbiddenFallback?: React.ReactNode;
	children: React.ReactNode;
} & (
	| {
			allowedRoles: $Enums.Role[];
			policyCheck?: never;
	  }
	| {
			allowedRoles?: never;
			policyCheck: boolean;
	  }
);

export const allRoles = Object.values($Enums.Role);

export function Authorization({
	policyCheck,
	allowedRoles,
	forbiddenFallback = null,
	children,
}: AuthorizationProps) {
	const { checkAccess } = useAuthorization();

	let canAccess = false;

	if (allowedRoles) {
		canAccess = checkAccess({ allowedRoles });
	}

	if (typeof policyCheck !== "undefined") {
		canAccess = policyCheck;
	}

	return <>{canAccess ? children : forbiddenFallback}</>;
}
