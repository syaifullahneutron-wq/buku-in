import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardLayout } from "@/components/layouts/DashboardLayout/DashboardLayout";
import { features } from "@repo/shared/features";
import { env } from "@repo/env";
import { db } from "@repo/database";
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
	const isBillingReturn = header.get("x-billing-return") === "1";

	if (session?.user?.isBanned) {
		redirect("/banned");
	}

	if (!session?.user?.id) {
		redirect("/sign-in");
	}

	if (isBillingReturn) {
		return <DashboardLayout>{children}</DashboardLayout>;
	} else if (features.onboardingFlow && session?.user?.id) {
		const user = await db.user.findUnique({
			where: { id: session.user.id },
			select: { hasOnboarded: true },
		});
		if (user && !user.hasOnboarded) {
			redirect("/onboarding");
		}
	}

	return <DashboardLayout>{children}</DashboardLayout>;
}
