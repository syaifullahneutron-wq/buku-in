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
import Link from "next/link";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { useLocale, useTranslations } from "next-intl";

type UserPerformedUnbansTableProps = {
	performedUnbans: UserProfile["performedUnbans"];
};

export function UserPerformedUnbansTable({
	performedUnbans,
}: UserPerformedUnbansTableProps) {
	const t = useTranslations("admin");
	const locale = useLocale();

	const performedUnbansColumns = [
		{
			header: t("colUser"),
			accessorKey: "user" as const,
			cell: (value: UserProfile["performedUnbans"][0]["user"]) => (
				<Link
					href={`/admin/users/${value.id}`}
					className="font-medium text-primary hover:underline"
				>
					<div>
						<p className="text-sm font-medium">{value.name}</p>
						<p className="text-xs text-muted-foreground">
							{value.email}
						</p>
					</div>
				</Link>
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
			header: t("colDate"),
			accessorKey: "unbannedAt" as const,
			cell: (value: Date | null) =>
				value
					? new Date(value).toLocaleDateString(locale, {
							year: "numeric",
							month: "short",
							day: "numeric",
							hour: "2-digit",
							minute: "2-digit",
						})
					: "-",
		},
	];

	return (
		<Card>
			<CardHeader>
				<CardTitle>{t("unbansPerformed")}</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="overflow-x-auto rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								{performedUnbansColumns.map((column) => (
									<TableHead key={String(column.accessorKey)}>
										{column.header}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{performedUnbans.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={performedUnbansColumns.length}
										className="text-center"
									>
										{t("noData")}
									</TableCell>
								</TableRow>
							) : (
								performedUnbans.map((row) => (
									<TableRow key={row.id}>
										{performedUnbansColumns.map(
											(column) => {
												const value =
													row[column.accessorKey];
												return (
													<TableCell
														key={String(
															column.accessorKey,
														)}
													>
														{column.cell
															? (
																	column.cell as (
																		value: unknown
																	) => React.ReactNode
																)(value)
															: String(
																	value ?? "",
																)}
													</TableCell>
												);
											},
										)}
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			</CardContent>
		</Card>
	);
}
