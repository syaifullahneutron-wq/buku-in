"use client";

import { UsersSearch } from "../UsersSearch/UsersSearch";
import { UsersTable } from "../UsersTable/UsersTable";
import { useTranslations } from "next-intl";

export function UsersContent() {
	const t = useTranslations("admin");

	return (
		<section className="flex flex-col gap-8">
			<h1 className="p-4 text-2xl font-semibold tracking-tight md:text-3xl">
				{t("usersTitle")}
			</h1>
			<UsersSearch />
			<UsersTable />
		</section>
	);
}
