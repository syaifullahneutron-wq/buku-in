"use client";

import { useState } from "react";

import { Button } from "@repo/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";

import { DeleteMyAccountDialog } from "../DeleteMyAccountDialog/DeleteMyAccountDialog";
import { useTranslations } from "next-intl";

export function DeleteMyAccount() {
	const t = useTranslations("profile");
	const [isDialogOpen, setIsDialogOpen] = useState(false);

	return (
		<section>
			<Card className="">
				<CardHeader>
					<CardTitle>{t("deleteTitle")}</CardTitle>
					<CardDescription>
						{t("deleteBody")}
					</CardDescription>
				</CardHeader>
				<CardFooter className="border-t px-6">
					<Button
						variant="destructive"
						onClick={() => setIsDialogOpen(true)}
					>
						{t("deleteConfirm")}
					</Button>
				</CardFooter>
			</Card>

			<DeleteMyAccountDialog
				isDialogOpen={isDialogOpen}
				setIsDialogOpen={setIsDialogOpen}
			/>
		</section>
	);
}
