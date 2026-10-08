"use client";

import { useState } from "react";
import { MessageSquarePlus, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import {
	createGuestFeedbackSchema,
	type CreateGuestFeedbackData,
} from "@repo/validations/feedback";
import { Button } from "@repo/ui/button";
import { Textarea } from "@repo/ui/textarea";
import { Input } from "@repo/ui/input";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/select";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@repo/ui/popover";
import { useCreateFeedback } from "@/hooks/useCreateFeedback";

export function FeedbackWidget() {
	const t = useTranslations("feedback");
	const [open, setOpen] = useState(false);
	const { mutateAsync, isPending } = useCreateFeedback();

	const form = useForm<CreateGuestFeedbackData>({
		resolver: zodResolver(createGuestFeedbackSchema),
		defaultValues: {
			message: "",
			type: "general",
			email: "",
		},
	});

	const onSubmit = async (values: CreateGuestFeedbackData) => {
		await mutateAsync(values);
		form.reset({ message: "", type: "general", email: "" });
		setOpen(false);
	};

	return (
		<div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild>
					<Button
						size="lg"
						className="h-12 gap-2 rounded-full px-4 shadow-lg"
						aria-label={t("trigger")}
					>
						<MessageSquarePlus className="size-4" />
						<span className="hidden sm:inline">{t("trigger")}</span>
					</Button>
				</PopoverTrigger>
				<PopoverContent
					align="end"
					side="top"
					sideOffset={12}
					className="w-[min(100vw-2rem,22rem)] gap-3 p-4"
				>
					<div className="space-y-1">
						<p className="text-sm font-medium">{t("title")}</p>
						<p className="text-xs text-muted-foreground">
							{t("description")}
						</p>
					</div>

					<Form {...form}>
						<form
							onSubmit={form.handleSubmit(onSubmit)}
							className="flex flex-col gap-3"
						>
							<FormField
								control={form.control}
								name="type"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("typeLabel")}</FormLabel>
										<Select
											value={field.value}
											onValueChange={field.onChange}
										>
											<FormControl>
												<SelectTrigger className="w-full">
													<SelectValue
														placeholder={t("typeLabel")}
													/>
												</SelectTrigger>
											</FormControl>
											<SelectContent>
												<SelectItem value="general">
													{t("types.general")}
												</SelectItem>
												<SelectItem value="bug">
													{t("types.bug")}
												</SelectItem>
												<SelectItem value="feature">
													{t("types.feature")}
												</SelectItem>
											</SelectContent>
										</Select>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("emailLabel")}</FormLabel>
										<FormControl>
											<Input
												type="email"
												placeholder={t("emailPlaceholder")}
												autoComplete="email"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="message"
								render={({ field }) => (
									<FormItem>
										<FormLabel>{t("messageLabel")}</FormLabel>
										<FormControl>
											<Textarea
												rows={4}
												placeholder={t("messagePlaceholder")}
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<Button
								type="submit"
								disabled={isPending}
								className="w-full"
							>
								{isPending ? (
									<>
										<Loader2 className="size-4 animate-spin" />
										{t("submitting")}
									</>
								) : (
									t("submit")
								)}
							</Button>
						</form>
					</Form>
				</PopoverContent>
			</Popover>
		</div>
	);
}
