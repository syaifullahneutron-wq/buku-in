"use client";

import { Badge } from "@repo/ui/badge";
import type { UserListItem } from "@/app/(dashboard)/admin/_types/admin.types";
import { $Enums } from "@repo/database/enums";
import { useLocale, useTranslations } from "next-intl";

export function useUserColumns() {
	const t = useTranslations("admin");
	const locale = useLocale();

	return [
		{
			header: t("colName"),
			accessorKey: "name" as keyof UserListItem,
		},
		{
			header: t("colEmail"),
			accessorKey: "email" as keyof UserListItem,
		},
		{
			header: t("colRole"),
			accessorKey: "role" as keyof UserListItem,
			cell: (value: $Enums.Role) => (
				<Badge
					variant={
						value === $Enums.Role.ADMIN ? "default" : "secondary"
					}
				>
					{value}
				</Badge>
			),
		},
		{
			header: t("colStatus"),
			accessorKey: "isBanned" as keyof UserListItem,
			cell: (value: boolean) => (
				<Badge variant={value ? "destructive" : "default"}>
					{value ? t("statusBanned") : t("statusActive")}
				</Badge>
			),
		},
		{
			header: t("colVerified"),
			accessorKey: "emailVerified" as keyof UserListItem,
			cell: (value: boolean) => (
				<Badge variant={value ? "default" : "secondary"}>
					{value ? t("statusVerified") : t("statusUnverified")}
				</Badge>
			),
		},
		{
			header: t("colOnboarded"),
			accessorKey: "hasOnboarded" as keyof UserListItem,
			cell: (value: boolean) => (
				<Badge variant={value ? "default" : "secondary"}>
					{value ? t("yes") : t("no")}
				</Badge>
			),
		},
		{
			header: t("colCreated"),
			accessorKey: "createdAt" as keyof UserListItem,
			cell: (value: Date) =>
				new Date(value).toLocaleDateString(locale, {
					year: "numeric",
					month: "short",
					day: "numeric",
				}),
		},
		{
			id: "actions",
			header: t("colActions"),
			accessorKey: "id" as keyof UserListItem,
		},
	];
}

export type UserColumn = ReturnType<typeof useUserColumns>[number];
