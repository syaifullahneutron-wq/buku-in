"use client";

import * as React from "react";
import { Spinner } from "@repo/ui/spinner";
import { useUsers } from "../../_hooks/useUsers";
import { useAdminContext } from "@/app/(dashboard)/admin/_contexts/adminContext";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@repo/ui/table";
import { Button } from "@repo/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UserListItem } from "@/app/(dashboard)/admin/_types/admin.types";
import { useUsersTableActions } from "../../_hooks/useUsersTableActions";
import { UserTableActions } from "../UserTableActions/UserTableActions";
import { BanUserDialog } from "../BanUserDialog/BanUserDialog";
import { UnbanUserDialog } from "../UnbanUserDialog/UnbanUserDialog";
import { DeleteUserDialog } from "../DeleteUserDialog/DeleteUserDialog";
import { useRouter } from "next/navigation";
import { MakeAdminDialog } from "../MakeAdminDialog/MakeAdminDialog";
import { RemoveAdminDialog } from "../RemoveAdminDialog/RemoveAdminDialog";
import { useTranslations } from "next-intl";
import { useUserColumns, type UserColumn } from "./usersTableColumns";

function UserTableRow({
	user,
	userColumns,
}: {
	user: UserListItem;
	userColumns: UserColumn[];
}) {
	const router = useRouter();
	const {
		form,
		unbanForm,
		isBanDialogOpen,
		isUnbanDialogOpen,
		isDeleteDialogOpen,
		isMakeAdminDialogOpen,
		isRemoveAdminDialogOpen,
		setIsBanDialogOpen,
		setIsUnbanDialogOpen,
		setIsDeleteDialogOpen,
		handleBanStatusDialog,
		handleAdminStatusDialog,
		setIsMakeAdminDialogOpen,
		setIsRemoveAdminDialogOpen,
	} = useUsersTableActions({
		userIsBanned: user.isBanned,
		userRole: user.role,
	});

	const handleViewUser = () => {
		router.push(`/admin/users/${user.id}`);
	};

	return (
		<>
			<TableRow>
				{userColumns.map((column) => {
					if (column.id === "actions") {
						return (
							<TableCell key="actions">
								<UserTableActions
									user={user}
									onViewUserActionClick={handleViewUser}
									onBanUserActionClick={handleBanStatusDialog}
									onDeleteUserActionClick={() =>
										setIsDeleteDialogOpen(true)
									}
									onMakeAdminActionClick={
										handleAdminStatusDialog
									}
								/>
							</TableCell>
						);
					}

					const value = user[column.accessorKey];
					return (
						<TableCell key={String(column.accessorKey)}>
							{column.cell
								? (
										column.cell as (
											value: unknown,
											row: UserListItem
										) => React.ReactNode
									)(value, user)
								: String(value ?? "")}
						</TableCell>
					);
				})}
			</TableRow>
			<BanUserDialog
				form={form}
				isDialogOpen={isBanDialogOpen}
				setIsDialogOpen={setIsBanDialogOpen}
				userEmail={user.email!}
				userId={user.id}
			/>
			<MakeAdminDialog
				isDialogOpen={isMakeAdminDialogOpen}
				setIsDialogOpen={setIsMakeAdminDialogOpen}
				userEmail={user.email!}
				userId={user.id}
			/>
			<RemoveAdminDialog
				isDialogOpen={isRemoveAdminDialogOpen}
				setIsDialogOpen={setIsRemoveAdminDialogOpen}
				userEmail={user.email!}
				userId={user.id}
			/>
			<UnbanUserDialog
				form={unbanForm}
				isDialogOpen={isUnbanDialogOpen}
				setIsDialogOpen={setIsUnbanDialogOpen}
				userEmail={user.email!}
				userId={user.id}
			/>
			<DeleteUserDialog
				isDialogOpen={isDeleteDialogOpen}
				setIsDialogOpen={setIsDeleteDialogOpen}
				userEmail={user.email!}
				userId={user.id}
			/>
		</>
	);
}

export function UsersTable() {
	const t = useTranslations("admin");
	const userColumns = useUserColumns();
	const { pagination, setPagination } = useAdminContext();
	const usersQuery = useUsers();

	if (usersQuery.isLoading && !usersQuery.data) {
		return (
			<div className="flex items-center justify-center p-8">
				<Spinner className="size-8" />
			</div>
		);
	}

	return (
		<div className="px-4">
			<div className="flex flex-col gap-4">
				<div className="overflow-x-auto rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								{userColumns.map((column) => (
									<TableHead
										key={
											column.id ||
											String(column.accessorKey)
										}
									>
										{column.header}
									</TableHead>
								))}
							</TableRow>
						</TableHeader>
						<TableBody>
							{usersQuery.users.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={userColumns.length}
										className="text-center"
									>
										{t("noData")}
									</TableCell>
								</TableRow>
							) : (
								usersQuery.users.map((row) => (
									<UserTableRow
										key={row.id}
										user={row}
										userColumns={userColumns}
									/>
								))
							)}
						</TableBody>
					</Table>
				</div>
				{usersQuery.pagination && (
					<div className="flex items-center justify-between">
						<div className="text-sm text-muted-foreground">
							{t("pageOf", {
								current: pagination.pageIndex + 1,
								total: usersQuery.pagination.totalPages,
							})}
						</div>
						<div className="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								onClick={() =>
									setPagination((prev) => ({
										...prev,
										pageIndex: Math.max(
											0,
											prev.pageIndex - 1
										),
									}))
								}
								disabled={pagination.pageIndex === 0}
							>
								<ChevronLeft className="size-4" />
								{t("previous")}
							</Button>
							<Button
								variant="outline"
								size="sm"
								onClick={() =>
									setPagination((prev) => ({
										...prev,
										pageIndex: prev.pageIndex + 1,
									}))
								}
								disabled={!usersQuery.pagination.hasMore}
							>
								{t("next")}
								<ChevronRight className="size-4" />
							</Button>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
