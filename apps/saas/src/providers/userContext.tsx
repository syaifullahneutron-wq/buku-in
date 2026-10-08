"use client";

import { createContext, useContext, useEffect } from "react";
import { identifyUser } from "@repo/analytics/client";
import { setUser } from "@repo/monitoring";
import { useUser } from "@/hooks/useUser";

import type { SafeSession } from "@repo/validations/user";

type UserContextType = {
	user: SafeSession | null;
	isLoading: boolean;
};

const UserContext = createContext<UserContextType | undefined>(undefined);

type UserProviderProps = {
	children: React.ReactNode;
	initialData?: SafeSession | null;
};

export function UserProvider({ children, initialData }: UserProviderProps) {
	const { user = null, isLoading } = useUser(initialData);

	useEffect(() => {
		setUser({
			user: user
				? {
						id: user.user.id,
						email: user.user.email ?? undefined,
						username: user.user.name ?? undefined,
					}
				: null,
		});

		if (user) {
			identifyUser({
				id: user.user.id,
				email: user.user.email ?? undefined,
				name: user.user.name ?? undefined,
			});
		}
	}, [user]);

	return (
		<UserContext.Provider value={{ user, isLoading }}>
			{children}
		</UserContext.Provider>
	);
}

export function useUserContext() {
	const context = useContext(UserContext);
	if (context === undefined) {
		throw new Error("useUserContext must be used within a UserProvider");
	}
	return context;
}
