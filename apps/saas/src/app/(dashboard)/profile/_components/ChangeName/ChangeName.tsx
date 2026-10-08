"use client";

import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { Input } from "@repo/ui/input";

import { useChangeName } from "../../_hooks/useChangeName";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
	changeNameSchema,
	ChangeNameData,
} from "@repo/validations/profile";
import { useUserContext } from "@/providers/userContext";
import { cn } from "@repo/ui/cn";
import { useTranslations } from "next-intl";

export function ChangeName() {
	const t = useTranslations("profile");
	const { user } = useUserContext();
	const changeNameMutation = useChangeName();

	const form = useForm<ChangeNameData>({
		resolver: zodResolver(changeNameSchema),
		defaultValues: {
			name: "",
		},
	});

	const onSubmit = async (values: ChangeNameData) => {
		await changeNameMutation.mutateAsync(values);
	};

	return (
		<Card className="">
			<CardHeader>
				<CardTitle>{user?.user.name}</CardTitle>
				<CardDescription>
					{t("displayNameHint")}
				</CardDescription>
			</CardHeader>
			<CardContent>
				<Form {...form}>
					<form className="w-full space-y-2">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("nameLabel")}</FormLabel>
									<FormControl>
										<Input
											className={cn(
												"transition-colors dark:border dark:border-primary-foreground/20"
											)}
											disabled={
												changeNameMutation.isPending
											}
											placeholder={t("namePlaceholder")}
											{...field}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</form>
				</Form>
			</CardContent>
			<CardFooter className="border-t px-6">
				<Button
					disabled={changeNameMutation.isPending}
					onClick={form.handleSubmit(onSubmit)}
				>
					{changeNameMutation.isPending ? t("saving") : t("save")}
				</Button>
			</CardFooter>
		</Card>
	);
}
