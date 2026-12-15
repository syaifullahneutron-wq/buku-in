"use client";

import type { ReactNode } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			// PRD 4.D: a second user's edits must show up without a manual reload.
			staleTime: 30 * 1000,
			gcTime: 10 * 60 * 1000,
			retry: 3,
			refetchOnWindowFocus: true,
		},
	},
});

export function QueryProvider({ children }: { children: ReactNode }) {
	return (
		<QueryClientProvider client={queryClient}>
			{children}
		</QueryClientProvider>
	);
}
