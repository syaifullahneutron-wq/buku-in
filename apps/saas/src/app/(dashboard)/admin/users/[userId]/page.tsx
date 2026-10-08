import type { Metadata } from "next";
import { UserProfileBody } from "../_components/UserProfileBody/UserProfileBody";
import { handle, serverApi } from "@/lib/api.server";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { pageLogging } from "@repo/monitoring";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: t("adminUserInfo"),
		description: t("adminUserInfo"),
	};
}

type UserProfileProps = {
	params: Promise<{ userId: string }>;
};

export default async function UserProfilePage({ params }: UserProfileProps) {
	const { userId } = await params;
	const t = await getTranslations("admin");

	pageLogging({
		component: "AdminUserProfilePage",
	});

	const api = await serverApi();
	const user = await handle<UserProfile>(
		api.admin.users[":userId"].$get({ param: { userId } }),
	);

	return (
		<section className="flex flex-col gap-8">
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("users")}
			</h1>
			<UserProfileBody user={user} />
		</section>
	);
}
