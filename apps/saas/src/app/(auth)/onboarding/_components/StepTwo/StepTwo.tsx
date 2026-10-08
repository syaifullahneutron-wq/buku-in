"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useWizard } from "react-use-wizard";
import { motion } from "framer-motion";
import {
	planAndIntervalSchema,
	mobileSchema,
	PlanAndInterval,
	Mobile,
} from "@repo/validations/onboarding";
import { useOnboardingContext } from "@/app/(auth)/onboarding/_contexts/onboardingContext";
import { useFinishOnboarding } from "../../_hooks/useFinishOnboarding";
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
import { SUBSCRIPTION_PLANS } from "@repo/payments/plans";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/select";
import { cn } from "@repo/ui/cn";
import { useTranslations } from "next-intl";

const stepTwoSchema = planAndIntervalSchema.merge(mobileSchema);
type StepTwoValues = PlanAndInterval & Mobile;

export function StepTwo() {
	const t = useTranslations();
	const { onboardingState, dispatchOnboarding } = useOnboardingContext();
	const { previousStep } = useWizard();
	const finishOnboarding = useFinishOnboarding();

	const form = useForm<StepTwoValues>({
		resolver: zodResolver(stepTwoSchema),
		defaultValues: {
			plan: onboardingState.plan,
			interval: onboardingState.interval,
			mobile: onboardingState.mobile,
		},
	});

	const onSubmit = async (values: StepTwoValues, goBack = false) => {
		dispatchOnboarding({
			type: "CHANGE_PLAN_AND_INTERVAL",
			payload: {
				plan: values.plan,
				interval: values.interval,
			},
		});
		dispatchOnboarding({
			type: "CHANGE_MOBILE",
			payload: { mobile: values.mobile },
		});

		if (goBack) {
			return previousStep();
		}

		await finishOnboarding.mutateAsync({
			name: onboardingState.name,
			mobile: values.mobile,
			plan: values.plan,
			interval: values.interval,
		});
	};

	return (
		<motion.div
			initial={{ opacity: 0, x: 20 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -20 }}
			transition={{ duration: 0.3 }}
			className="w-full max-w-4xl mx-auto space-y-6 p-6"
		>
			<div className="text-center space-y-2">
				<h2 className="text-3xl font-bold tracking-tight">
					{t("onboarding.planTitle")}
				</h2>
				<p className="text-muted-foreground">
					{t("onboarding.planSubtitle")}
				</p>
			</div>

			<Form {...form}>
				<form className="space-y-6">
					<FormField
						control={form.control}
						name="plan"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("onboarding.planLabel")}</FormLabel>
								<Select
									defaultValue={field.value}
									disabled={form.formState.isSubmitting}
									onValueChange={(value) => {
										field.onChange(
											value as PlanAndInterval["plan"]
										);
									}}
								>
									<FormControl>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										{SUBSCRIPTION_PLANS.map((plan) => (
											<SelectItem
												key={plan.name}
												value={plan.name}
											>
												<section className="flex items-center gap-2">
													<div
														className={cn(
															"size-2 rounded-full",
															plan.color
														)}
													/>
													<p>
														{t(`plans.${plan.name}.name`)}
													</p>
												</section>
											</SelectItem>
										))}
									</SelectContent>
								</Select>

								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="interval"
						render={({ field }) => (
							<FormItem>
								<FormLabel>
									{t("onboarding.intervalLabel")}
								</FormLabel>
								<Select
									defaultValue={field.value}
									disabled={form.formState.isSubmitting}
									onValueChange={(value) => {
										field.onChange(
											value as PlanAndInterval["interval"]
										);
									}}
								>
									<FormControl>
										<SelectTrigger className="w-full">
											<SelectValue />
										</SelectTrigger>
									</FormControl>
									<SelectContent>
										<SelectItem value="monthly">
											{t("onboarding.monthly")}
										</SelectItem>
										<SelectItem value="yearly">
											{t("onboarding.yearly")}
										</SelectItem>
									</SelectContent>
								</Select>

								<FormMessage />
							</FormItem>
						)}
					/>

					<FormField
						control={form.control}
						name="mobile"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("onboarding.mobileLabel")}</FormLabel>
								<FormControl>
									<Input
										{...field}
										type="tel"
										placeholder={t("onboarding.mobilePlaceholder")}
										disabled={form.formState.isSubmitting}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>

					<div className="flex space-x-4 pt-4">
						<Button
							type="button"
							variant="outline"
							onClick={() =>
								form.handleSubmit((values) =>
									onSubmit(values, true)
								)()
							}
							className="flex-1"
							size="lg"
						>
							{t("onboarding.back")}
						</Button>
						<Button
							type="button"
							onClick={form.handleSubmit((values) =>
								onSubmit(values)
							)}
							disabled={finishOnboarding.isPending}
							className="flex-1"
							size="lg"
						>
							{finishOnboarding.isPending
								? t("onboarding.starting")
								: t("onboarding.continuePayment")}
						</Button>
					</div>
				</form>
			</Form>
		</motion.div>
	);
}
