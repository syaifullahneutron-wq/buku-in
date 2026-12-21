"use client";

import { ThemeProvider } from "@repo/ui/theme-provider";
import { Toaster } from "@repo/ui/sonner";

import { QueryProvider } from "@/providers/queryProvider";
import { UserProvider } from "@/providers/userContext";
import type { SafeSession } from "@repo/validations/user";

type ProvidersProps = {
	children: React.ReactNode;
	initialSession?: SafeSession | null;
};

export function Providers({ children, initialSession }: ProvidersProps) {
	return (
		<>
			<QueryProvider>
				<UserProvider initialData={initialSession}>
					<ThemeProvider
						disableTransitionOnChange
						enableSystem={false}
						attribute="class"
						defaultTheme="light"
					>
						{children}
					</ThemeProvider>
				</UserProvider>
			</QueryProvider>
			<Toaster />
		</>
	);
}
