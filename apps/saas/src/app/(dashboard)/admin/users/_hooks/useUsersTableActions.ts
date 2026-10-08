"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	banSchema,
	unbanSchema,
	BanSchema,
	UnbanSchema,
	MakeAdminInputData,
	makeAdminInputSchema,
} from "@repo/validations/admin";
import { $Enums } from "@repo/database/enums";

export function useUsersTableActions({
	userIsBanned,
	userRole,
}: {
	userIsBanned: boolean;
	userRole: $Enums.Role;
}) {
	const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
	const [isUnbanDialogOpen, setIsUnbanDialogOpen] = useState(false);
	const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
	const [isMakeAdminDialogOpen, setIsMakeAdminDialogOpen] = useState(false);
	const [isRemoveAdminDialogOpen, setIsRemoveAdminDialogOpen] =
		useState(false);

	const banForm = useForm<BanSchema>({
		resolver: zodResolver(banSchema),
		defaultValues: {
			reason: "",
		},
	});

	const unbanForm = useForm<UnbanSchema>({
		resolver: zodResolver(unbanSchema),
		defaultValues: {
			reason: "",
		},
	});

	const makeAdminForm = useForm<MakeAdminInputData>({
		resolver: zodResolver(makeAdminInputSchema),
		defaultValues: {
			userId: "",
		},
	});

	const handleBanStatusDialog = () => {
		if (userIsBanned) {
			setIsUnbanDialogOpen(true);
		} else {
			setIsBanDialogOpen(true);
		}
	};

	const handleAdminStatusDialog = () => {
		if (userRole === $Enums.Role.ADMIN) {
			setIsRemoveAdminDialogOpen(true);
		} else {
			setIsMakeAdminDialogOpen(true);
		}
	};

	return {
		form: banForm,
		unbanForm,
		makeAdminForm,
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
	};
}
