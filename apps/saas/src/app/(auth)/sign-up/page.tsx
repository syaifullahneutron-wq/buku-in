import type { Metadata } from "next";
import { getEnabledSocialProviders } from "@repo/auth/providers";
import { getTranslations } from "next-intl/server";

import { SignUpPage } from "./_components/SignUpPage/SignUpPage";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("auth");
	return { title: t("signUpTitle"), description: t("signUpTitle") };
}

export default function page() {
	const providers = getEnabledSocialProviders();
	return <SignUpPage providers={providers} />;
}
