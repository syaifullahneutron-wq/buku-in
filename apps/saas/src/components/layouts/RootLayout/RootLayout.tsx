import { Providers } from "@/app/providers";
import { handle, serverApi } from "@/lib/api.server";
import type { SafeSession } from "@repo/validations/user";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "@/app/globals.css";

export async function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	const api = await serverApi();
	const initialSession = await handle<SafeSession | null>(api.me.$get());
	const locale = await getLocale();
	const messages = await getMessages();

	return (
		<html suppressHydrationWarning lang={locale}>
			<body className={"font-sf-mono"}>
				<NextIntlClientProvider locale={locale} messages={messages}>
					<Providers initialSession={initialSession}>
						{children}
					</Providers>
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
