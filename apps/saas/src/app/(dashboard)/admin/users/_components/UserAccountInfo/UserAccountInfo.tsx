"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { useLocale, useTranslations } from "next-intl";

type UserAccountInfoProps = {
	user: UserProfile;
};

export function UserAccountInfo({ user }: UserAccountInfoProps) {
	const t = useTranslations("admin");
	const locale = useLocale();
	const dateOpts: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit",
	};

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t("accountInfo")}</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 sm:grid-cols-2">
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("userId")}
					</p>
					<p className="text-sm">{user.id}</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("colEmail")}
					</p>
					<p className="text-sm">{user.email}</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("colVerified")}
					</p>
					<Badge
						variant={user.emailVerified ? "default" : "secondary"}
					>
						{user.emailVerified
							? t("statusVerified")
							: t("statusUnverified")}
					</Badge>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("colOnboarded")}
					</p>
					<Badge
						variant={user.hasOnboarded ? "default" : "secondary"}
					>
						{user.hasOnboarded ? t("yes") : t("no")}
					</Badge>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("colCreated")}
					</p>
					<p className="text-sm">
						{new Date(user.createdAt).toLocaleString(
							locale,
							dateOpts,
						)}
					</p>
				</div>
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-muted-foreground">
						{t("lastUpdated")}
					</p>
					<p className="text-sm">
						{new Date(user.updatedAt).toLocaleString(
							locale,
							dateOpts,
						)}
					</p>
				</div>
			</CardContent>
		</Card>
	);
}
