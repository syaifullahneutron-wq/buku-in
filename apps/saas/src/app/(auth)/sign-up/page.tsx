import type { Metadata } from "next";
import { getEnabledSocialProviders } from "@repo/auth/providers";
import { db } from "@repo/database";
import { isPublicSignupDisabled } from "@repo/env";
import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";

import { SignUpPage } from "./_components/SignUpPage/SignUpPage";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("auth");
	return { title: t("signUpTitle"), description: t("signUpTitle") };
}

export default async function page() {
	// Two doors: a fresh database still lets the first account become OWNER,
	// anything after that is created by the Owner from Manajemen Admin.
	if (isPublicSignupDisabled()) {
		const userCount = await db.user.count();
		if (userCount > 0) redirect("/sign-in");
	}
	const providers = getEnabledSocialProviders();
	return <SignUpPage providers={providers} />;
}
