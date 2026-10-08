"use client";

import { useState } from "react";

import { Button } from "@repo/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import { useTranslations } from "next-intl";

type PaymentSuccessDialogProps = {
	billing?: string;
};

export function PaymentSuccessDialog({ billing }: PaymentSuccessDialogProps) {
	const t = useTranslations("dashboard");
	const [openModal, setOpenModal] = useState(() => billing === "success");

	return (
		<Dialog open={openModal} onOpenChange={setOpenModal}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("paymentSuccessTitle")}</DialogTitle>
					<DialogDescription>
						{t("paymentSuccessBody")}
					</DialogDescription>
				</DialogHeader>
				<DialogFooter className="sm:justify-start">
					<DialogClose asChild>
						<Button type="button" variant="default">
							{t("paymentSuccessCta")}
						</Button>
					</DialogClose>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
