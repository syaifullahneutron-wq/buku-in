"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@repo/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@repo/ui/dropdown-menu";
import type { UserListItem } from "@/app/(dashboard)/admin/_types/admin.types";
import { $Enums } from "@repo/database/enums";
import { useTranslations } from "next-intl";

type UserTableActionsProps = {
	user: UserListItem;
	onViewUserActionClick: () => void;
	onBanUserActionClick: () => void;
	onDeleteUserActionClick: () => void;
	onMakeAdminActionClick: () => void;
};

export function UserTableActions({
	user,
	onViewUserActionClick,
	onBanUserActionClick,
	onDeleteUserActionClick,
	onMakeAdminActionClick,
}: UserTableActionsProps) {
	const t = useTranslations("admin");
	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="outline" className="size-8 p-0">
					<span className="sr-only">{t("openMenu")}</span>
					<MoreHorizontal className="size-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuItem onClick={onViewUserActionClick}>
					{t("viewUserMenu")}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={onBanUserActionClick}>
					{user.isBanned ? t("unbanUser") : t("banUser")}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={onMakeAdminActionClick}>
					{user.role === $Enums.Role.ADMIN
						? t("removeAdmin")
						: t("makeAdmin")}
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem
					variant="destructive"
					onClick={onDeleteUserActionClick}
				>
					{t("deleteUser")}
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
