"use client";

import Link from "next/link";
import { Button } from "@repo/ui/button";
import { Autocomplete } from "@repo/ui/autocomplete";
import { useSearchUsers } from "../../_hooks/useSearchUsersAutocomplete";
import { useTranslations } from "next-intl";

export function UsersSearch() {
	const t = useTranslations("admin");
	const {
		selectedOption,
		setSelectedOption,
		setInputValue,
		userOptions,
		searchUsersQuery,
	} = useSearchUsers();

	return (
		<section className="flex items-center gap-2 px-4">
			<div className="w-full max-w-md">
				<Autocomplete
					emptyCommandMessage={t("noUsersFound")}
					inputPlaceholder={t("searchPlaceholder")}
					isLoading={searchUsersQuery.isFetching}
					options={userOptions}
					searchPlaceholder={t("searchPlaceholder")}
					selectedOption={selectedOption}
					setSelectedOption={setSelectedOption}
					onInputChange={(searchQuery) => {
						setInputValue(searchQuery);
					}}
				/>
			</div>
			<Button asChild disabled={!selectedOption.value}>
				<Link href={`/admin/users/${selectedOption.value}`}>
					{t("viewUser")}
				</Link>
			</Button>
		</section>
	);
}
