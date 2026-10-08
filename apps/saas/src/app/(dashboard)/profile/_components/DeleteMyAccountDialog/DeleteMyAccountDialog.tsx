"use client";

import { Button } from "@repo/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { Input } from "@repo/ui/input";

import { useDeleteMyAccount } from "../../_hooks/useDeleteMyAccount";
import { useUserContext } from "@/providers/userContext";
import { useForm } from "react-hook-form";
import {
	deleteUserSchema,
	DeleteUserFormData,
} from "@repo/validations/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

type DeleteUserDialogProps = {
	isDialogOpen: boolean;
	setIsDialogOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function DeleteMyAccountDialog({
	isDialogOpen,
	setIsDialogOpen,
}: DeleteUserDialogProps) {
	const t = useTranslations("profile");
	const { user } = useUserContext();
	const userEmail = user?.user.email || "";
	const deleteUserMutation = useDeleteMyAccount();

	const form = useForm<DeleteUserFormData>({
		resolver: zodResolver(deleteUserSchema),
		defaultValues: {
			email: "",
		},
	});

	const onSubmit = async (values: DeleteUserFormData) => {
		await deleteUserMutation.mutateAsync(values);
		setIsDialogOpen(false);
	};

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("deleteDialogTitle")}</DialogTitle>
					<DialogDescription>
						{t("deleteDialogBody")}
					</DialogDescription>
					<Form {...form}>
						<form
							className="space-y-8"
							onSubmit={form.handleSubmit(onSubmit)}
						>
							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel className="mt-4">
											{t("confirmEmail")}
										</FormLabel>
										<FormControl>
											<Input
												{...field}
												disabled={
													deleteUserMutation.isPending
												}
												placeholder={userEmail}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<section className="flex items-center justify-end gap-2">
								<Button
									disabled={deleteUserMutation.isPending}
									type="submit"
									variant="destructive"
								>
									{deleteUserMutation.isPending
										? t("deleting")
										: t("confirmDelete")}
								</Button>
							</section>
						</form>
					</Form>
				</DialogHeader>
			</DialogContent>
		</Dialog>
	);
}
