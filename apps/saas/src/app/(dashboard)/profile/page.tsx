import type { Metadata } from "next";

import { ProfilePage } from "./_components/ProfilePage/ProfilePage";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("profile");
	return { title: t("title"), description: t("title") };
}

export default function page() {
	pageLogging({
		component: "ProfilePage",
	});
	return <ProfilePage />;
}
