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
import { UnbanSchema } from "@repo/validations/admin";
import { useUnbanUser } from "../../_hooks/useUnbanUser";
import { useTranslations } from "next-intl";

type UnbanUserDialogProps = {
	form: ReturnType<typeof useForm<{ reason?: string }>>;
	isDialogOpen: boolean;
	setIsDialogOpen: (open: boolean) => void;
	userEmail: string;
	userId: string;
};

export function UnbanUserDialog({
	form,
	isDialogOpen,
	setIsDialogOpen,
	userEmail,
	userId,
}: UnbanUserDialogProps) {
	const t = useTranslations("admin");
	const { mutateAsync, isPending } = useUnbanUser({
		userId,
		onSuccess: () => {
			form.reset();
			setIsDialogOpen(false);
		},
	});

	const onSubmit = async (data: UnbanSchema) => {
		await mutateAsync(data);
	};

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("unbanTitle")}</DialogTitle>
					<DialogDescription>
						{t("unbanDescription", { email: userEmail })}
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
									<FormLabel>{t("reasonOptional")}</FormLabel>
									<FormControl>
										<Input
											placeholder={t("unbanReasonPlaceholder")}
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
							<Button type="submit" disabled={isPending}>
								{isPending ? t("unbanning") : t("unbanUser")}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
