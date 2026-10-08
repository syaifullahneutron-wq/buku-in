"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@repo/ui/table";
import { Badge } from "@repo/ui/badge";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { useLocale, useTranslations } from "next-intl";

type UserBansTableProps = {
	bans: UserProfile["bans"];
	isBanned: boolean;
};

export function UserBansTable({ bans, isBanned }: UserBansTableProps) {
	const t = useTranslations("admin");
	const locale = useLocale();
	const dateOpts: Intl.DateTimeFormatOptions = {
		year: "numeric",
		month: "short",
		day: "numeric",
	};

	const banColumns = [
		{
			header: t("colReason"),
			accessorKey: "banReason" as const,
		},
		{
			header: t("colBannedBy"),
			accessorKey: "bannedBy" as const,
			cell: (value: UserProfile["bans"][0]["bannedBy"]) =>
				value ? (
					<div>
						<p className="text-sm font-medium">{value.name}</p>
						<p className="text-xs text-muted-foreground">
							{value.email}
						</p>
					</div>
				) : (
					<span className="text-sm text-muted-foreground">
						{t("system")}
					</span>
				),
		},
		{
			header: t("colUnbannedBy"),
			accessorKey: "unbannedBy" as const,
			cell: (value: UserProfile["bans"][0]["unbannedBy"]) =>
				value ? (
					<div>
						<p className="text-sm font-medium">{value.name}</p>
						<p className="text-xs text-muted-foreground">
							{value.email}
						</p>
					</div>
				) : (
					<span className="text-sm text-muted-foreground">-</span>
				),
		},
		{
			header: t("colUnbanReason"),
			accessorKey: "unbanReason" as const,
			cell: (value: string | null) =>
				value ? (
					<span className="text-sm">{value}</span>
				) : (
					<span className="text-sm text-muted-foreground">-</span>
				),
		},
		{
			header: t("colStatus"),
			accessorKey: "unbannedAt" as const,
			cell: (value: Date | null) => (
				<Badge variant={value ? "secondary" : "destructive"}>
					{value ? t("unban") : t("statusActive")}
				</Badge>
			),
		},
		{
			header: t("colCreated"),
			accessorKey: "createdAt" as const,
			cell: (value: Date) =>
				new Date(value).toLocaleDateString(locale, dateOpts),
		},
		{
			header: t("colUnbannedAt"),
			accessorKey: "unbannedAt" as const,
			cell: (value: Date | null) =>
				value
					? new Date(value).toLocaleDateString(locale, dateOpts)
					: "-",
		},
	];

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					{t("banHistory")}
					{isBanned && (
						<Badge variant="destructive">
							{t("currentlyBanned")}
						</Badge>
					)}
				</CardTitle>
			</CardHeader>
			<CardContent>
				{bans.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						{t("noBanHistory")}
					</p>
				) : (
					<div className="overflow-x-auto rounded-md border">
						<Table>
							<TableHeader>
								<TableRow>
									{banColumns.map((column) => (
										<TableHead key={String(column.header)}>
											{column.header}
										</TableHead>
									))}
								</TableRow>
							</TableHeader>
							<TableBody>
								{bans.map((row) => (
									<TableRow key={row.id}>
										{banColumns.map((column) => {
											const value =
												row[column.accessorKey];
											return (
												<TableCell
													key={String(column.header)}
												>
													{column.cell
														? (
																column.cell as (
																	value: unknown
																) => React.ReactNode
															)(value)
														: String(value ?? "")}
												</TableCell>
											);
										})}
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
