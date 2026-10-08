"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useWizard } from "react-use-wizard";
import { motion } from "framer-motion";
import { nameSchema, type Name } from "@repo/validations/onboarding";
import { useOnboardingContext } from "@/app/(auth)/onboarding/_contexts/onboardingContext";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { useTranslations } from "next-intl";

export function StepOne() {
	const t = useTranslations("onboarding");
	const { onboardingState, dispatchOnboarding } = useOnboardingContext();
	const { nextStep } = useWizard();

	const form = useForm<Name>({
		resolver: zodResolver(nameSchema),
		defaultValues: { name: onboardingState.name },
	});

	const onSubmit = (values: Name) => {
		dispatchOnboarding({
			type: "CHANGE_NAME",
			payload: values,
		});
		nextStep();
	};

	return (
		<motion.div
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -20 }}
			transition={{ duration: 0.3 }}
			className="w-full max-w-md mx-auto space-y-6 p-6"
		>
			<div className="text-center space-y-2">
				<h2 className="text-3xl font-bold tracking-tight">
					{t("nameTitle")}
				</h2>
				<p className="text-muted-foreground">{t("nameSubtitle")}</p>
			</div>

			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="space-y-6"
				>
					<FormField
						control={form.control}
						name="name"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("nameLabel")}</FormLabel>
								<FormControl>
									<Input
										{...field}
										placeholder={t("namePlaceholder")}
										autoFocus
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<Button type="submit" className="w-full" size="lg">
						{t("continue")}
					</Button>
				</form>
			</Form>
		</motion.div>
	);
}
