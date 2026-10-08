"use client";

import { useForm } from "react-hook-form";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import { Button } from "@repo/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { Input } from "@repo/ui/input";
import { type BanSchema } from "@repo/validations/admin";
import { useBanUser } from "../../_hooks/useBanUser";
import { useTranslations } from "next-intl";

type BanUserDialogProps = {
	form: ReturnType<typeof useForm<BanSchema>>;
	isDialogOpen: boolean;
	setIsDialogOpen: (open: boolean) => void;
	userEmail: string;
	userId: string;
};

export function BanUserDialog({
	form,
	isDialogOpen,
	setIsDialogOpen,
	userEmail,
	userId,
}: BanUserDialogProps) {
	const t = useTranslations("admin");
	const { mutateAsync, isPending } = useBanUser({
		userId,
		onSuccess: () => {
			form.reset();
			setIsDialogOpen(false);
		},
	});

	const onSubmit = async (data: BanSchema) => {
		await mutateAsync(data);
	};

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("banTitle")}</DialogTitle>
					<DialogDescription>
						{t("banDescription", { email: userEmail })}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="space-y-4"
					>
						<FormField
							control={form.control}
							name="reason"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("reason")}</FormLabel>
									<FormControl>
										<Input
											placeholder={t("banReasonPlaceholder")}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => setIsDialogOpen(false)}
								disabled={isPending}
							>
								{t("cancel")}
							</Button>
							<Button
								type="submit"
								variant="destructive"
								disabled={isPending}
							>
								{isPending ? t("banning") : t("banUser")}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
