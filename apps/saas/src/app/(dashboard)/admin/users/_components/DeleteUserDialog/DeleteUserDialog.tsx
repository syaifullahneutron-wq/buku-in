"use client";

import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import { Button } from "@repo/ui/button";
import { toast } from "sonner";
import { Input } from "@repo/ui/input";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
	DeleteUserFormData,
	deleteUserSchema,
} from "@repo/validations/profile";
import { useDeleteUser } from "../../_hooks/useDeleteUser";
import { useTranslations } from "next-intl";

type DeleteUserDialogProps = {
	isDialogOpen: boolean;
	setIsDialogOpen: (open: boolean) => void;
	userEmail: string;
	userId: string;
};

export function DeleteUserDialog({
	isDialogOpen,
	setIsDialogOpen,
	userEmail,
	userId,
}: DeleteUserDialogProps) {
	const t = useTranslations("admin");
	const form = useForm<DeleteUserFormData>({
		resolver: zodResolver(deleteUserSchema),
		defaultValues: {
			email: "",
		},
	});

	const { mutateAsync, isPending } = useDeleteUser({
		userId,
		onSuccess: () => {
			form.reset();
			setIsDialogOpen(false);
		},
	});

	const onSubmit = async (values: DeleteUserFormData) => {
		if (values.email !== userEmail) {
			toast.error(t("invalidEmail"));
			return;
		}
		await mutateAsync();
	};

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("deleteTitle")}</DialogTitle>
					<DialogDescription>
						{t("deleteDescription", { email: userEmail })}
					</DialogDescription>
					<Form {...form}>
						<form>
							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("colEmail")}</FormLabel>
										<FormControl>
											<Input
												placeholder={userEmail}
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</form>
					</Form>
				</DialogHeader>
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
						type="button"
						variant="destructive"
						onClick={form.handleSubmit(onSubmit)}
						disabled={isPending}
					>
						{isPending ? t("deleting") : t("delete")}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
