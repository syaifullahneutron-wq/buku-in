import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardLayout } from "@/components/layouts/DashboardLayout/DashboardLayout";
import { env } from "@repo/env";
import { auth } from "@repo/auth";
import { headers } from "next/headers";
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

export default async function Layout({
	children,
}: {
	children: React.ReactNode;
}) {
	const header = await headers();
	const session = await auth.api.getSession({ headers: header });

	if (session?.user?.isBanned) {
		redirect("/banned");
	}

	if (!session?.user?.id) {
		redirect("/sign-in");
	}

	return <DashboardLayout>{children}</DashboardLayout>;
}
