"use client";

import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "@repo/ui/theme-provider";
import { Toaster } from "@repo/ui/sonner";

const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 5 * 60 * 1000,
			gcTime: 10 * 60 * 1000,
			retry: 3,
			refetchOnWindowFocus: false,
		},
	},
});

type ProvidersProps = {
	children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
	return (
		<QueryClientProvider client={queryClient}>
			<ThemeProvider
				disableTransitionOnChange
				enableSystem
				attribute="class"
				defaultTheme="system"
			>
				{children}
			</ThemeProvider>
			<Toaster />
		</QueryClientProvider>
	);
}
