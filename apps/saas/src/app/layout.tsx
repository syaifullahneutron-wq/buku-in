import type { Metadata } from "next";

import { RootLayout } from "@/components/layouts/RootLayout/RootLayout";
import { env } from "@repo/env";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");

	return {
		metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),
		title: {
			template: t("titleTemplate"),
			default: t("defaultTitle"),
		},
	};
}

export default RootLayout;
