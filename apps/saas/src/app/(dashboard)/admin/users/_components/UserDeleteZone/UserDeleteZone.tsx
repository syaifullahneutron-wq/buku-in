"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@repo/ui/dialog";
import { AlertTriangle } from "lucide-react";
import { breadCrumbLogging, BREADCRUMB_CATEGORY } from "@repo/monitoring";
import { useTranslations } from "next-intl";
import { useDeleteUser } from "../../_hooks/useDeleteUser";

type UserDeleteZoneProps = {
	userEmail: string;
	userId: string;
};

export function UserDeleteZone({ userEmail, userId }: UserDeleteZoneProps) {
	const t = useTranslations("admin");
	const [open, setOpen] = useState(false);

	const { mutateAsync, isPending } = useDeleteUser({
		userId,
		onSuccess: () => {
			setOpen(false);
		},
	});

	const handleDelete = async () => {
		breadCrumbLogging({
			category: BREADCRUMB_CATEGORY.ADMIN,
			component: "admin.users.components.UserDeleteZone",
			context: {
				deleteUser: { userId },
			},
		});
		await mutateAsync();
	};

	return (
		<Card className="border-destructive">
			<CardHeader>
				<CardTitle className="flex items-center gap-2 text-destructive">
					<AlertTriangle className="size-5" />
					{t("dangerZone")}
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className="flex flex-col gap-4">
					<div>
						<p className="text-sm font-medium">
							{t("deleteUserAccount")}
						</p>
						<p className="text-sm text-muted-foreground">
							{t("deleteUserHint")}
						</p>
					</div>
					<Dialog open={open} onOpenChange={setOpen}>
						<DialogTrigger asChild>
							<Button variant="destructive" className="w-fit">
								{t("deleteUser")}
							</Button>
						</DialogTrigger>
						<DialogContent>
							<DialogHeader>
								<DialogTitle>{t("deleteTitle")}</DialogTitle>
								<DialogDescription>
									{t("deleteDescription", {
										email: userEmail,
									})}
								</DialogDescription>
							</DialogHeader>
							<DialogFooter>
								<DialogClose asChild>
									<Button variant="outline">
										{t("cancel")}
									</Button>
								</DialogClose>
								<Button
									variant="destructive"
									onClick={handleDelete}
									disabled={isPending}
								>
									{isPending ? t("deleting") : t("delete")}
								</Button>
							</DialogFooter>
						</DialogContent>
					</Dialog>
				</div>
			</CardContent>
		</Card>
	);
}
