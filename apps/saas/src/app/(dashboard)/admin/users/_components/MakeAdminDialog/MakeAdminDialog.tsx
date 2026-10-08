"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import {
	AdminActionInputData,
	adminActionInputSchema,
} from "@repo/validations/admin";
import { toast } from "sonner";
import { useMakeAdmin } from "../../_hooks/useMakeAdmin";
import { useTranslations } from "next-intl";

type MakeAdminDialogProps = {
	isDialogOpen: boolean;
	setIsDialogOpen: (open: boolean) => void;
	userEmail: string;
	userId: string;
};

export function MakeAdminDialog({
	isDialogOpen,
	setIsDialogOpen,
	userEmail,
	userId,
}: MakeAdminDialogProps) {
	const t = useTranslations("admin");
	const form = useForm<AdminActionInputData>({
		resolver: zodResolver(adminActionInputSchema),
		defaultValues: {
			email: "",
		},
	});

	const { mutateAsync, isPending } = useMakeAdmin({
		userId,
		onSuccess: () => {
			form.reset();
			setIsDialogOpen(false);
		},
	});

	const onSubmit = async (data: AdminActionInputData) => {
		if (data.email !== userEmail) {
			toast.error(t("invalidEmail"));
			return;
		}
		await mutateAsync();
	};

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("makeAdminTitle")}</DialogTitle>
					<DialogDescription>
						{t("makeAdminDescription", { email: userEmail })}
					</DialogDescription>
				</DialogHeader>
				<Form {...form}>
					<form
						onSubmit={form.handleSubmit(onSubmit)}
						className="space-y-4"
					>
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
								{isPending ? t("makingAdmin") : t("makeAdminTitle")}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
