"use client";

import { useState } from "react";
import type { SocialProviderId } from "@repo/auth/providers";
import { Button } from "@repo/ui/button";
import { cn } from "@repo/ui/cn";
import {
	Form,
	FormControl,
	FormItem,
	FormLabel,
	FormMessage,
} from "@repo/ui/form";
import { Input } from "@repo/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@repo/ui/input-otp";
import { Separator } from "@repo/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@repo/ui/tabs";
import {
	emailOtpSendSchema,
	emailOtpVerifySchema,
	magicLinkSchema,
	type EmailOtpSendData,
	type EmailOtpVerifyData,
	type MagicLinkData,
} from "@repo/validations/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { SubmitHandler, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { captureEvent } from "@repo/analytics/client";
import { clientEnv } from "@repo/env/client";
import {
	INITIAL_EMAIL_OTP_SEND_FORM,
	INITIAL_EMAIL_OTP_VERIFY_FORM,
	INITIAL_MAGIC_LINK_FORM,
} from "@/constants/formConstants";
import { useMagicLink } from "@/hooks/useMagicLink";
import { useSendEmailOtp } from "@/hooks/useSendEmailOtp";
import { useVerifyEmailOtp } from "@/hooks/useVerifyEmailOtp";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons/SocialAuthButtons";
import { SignInPasswordForm } from "@/components/auth/SignInPasswordForm/SignInPasswordForm";

type AuthFormMode = "sign-in" | "sign-up";

function authSuccessEvent(mode: AuthFormMode) {
	return mode === "sign-in" ? "user_signed_in" : "user_signed_up";
}

type AuthFormProps = {
	mode: AuthFormMode;
	providers: SocialProviderId[];
	className?: string;
};

export function AuthForm({ mode, providers, className }: AuthFormProps) {
	const t = useTranslations("auth");
	const locale = useLocale();
	const marketing = clientEnv.NEXT_PUBLIC_MARKETING_URL;
	const isSignIn = mode === "sign-in";

	return (
		<div
			className={cn(
				"mt-8 mb-auto flex w-full max-w-md flex-col gap-6 pb-16",
				className,
			)}
		>
			<div>
				<h1 className="text-3xl font-bold tracking-tighter">
					{isSignIn ? t("welcomeBack") : t("signUpTitle")}
				</h1>
				<p className="mt-2 text-sm text-muted-foreground">
					{isSignIn ? t("welcomeBackSubtitle") : t("signUpSubtitle")}
				</p>
			</div>

			<div className="flex flex-col gap-2">
				<SocialAuthButtons mode={mode} providers={providers} />
			</div>

			<div className="relative h-5 text-sm">
				<Separator className="absolute inset-0 top-1/2" />
				<span className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground">
					{t("orContinueWith")}
				</span>
			</div>

			<Tabs
				defaultValue={isSignIn ? "password" : "magic-link"}
				className="w-full gap-2"
			>
				<TabsList className="w-full bg-muted">
					{isSignIn && (
						<TabsTrigger
							value="password"
							className="w-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground data-[state=inactive]:bg-transparent data-[state=inactive]:text-muted-foreground"
						>
							Username
						</TabsTrigger>
					)}
					<TabsTrigger
						value="magic-link"
						className="w-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground data-[state=inactive]:bg-transparent data-[state=inactive]:text-muted-foreground"
					>
						{t("tabMagicLink")}
					</TabsTrigger>
					<TabsTrigger
						value="otp"
						className="w-full data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground data-[state=inactive]:bg-transparent data-[state=inactive]:text-muted-foreground"
					>
						{t("tabOtp")}
					</TabsTrigger>
				</TabsList>
				<TabsContent value="magic-link" className="mt-4 w-full">
					<MagicLinkPanel />
				</TabsContent>
				{isSignIn && (
					<TabsContent value="password" className="mt-4 w-full">
						<SignInPasswordForm />
					</TabsContent>
				)}
				<TabsContent value="otp" className="mt-4 w-full">
					<OtpPanel mode={mode} />
				</TabsContent>
			</Tabs>

			<div className="flex items-center justify-center pt-2">
				<p className="text-sm text-muted-foreground">
					{isSignIn ? t("noAccount") : t("hasAccount")}
					<Link
						href={isSignIn ? "/sign-up" : "/sign-in"}
						className="pl-2 font-medium underline underline-offset-4 hover:text-primary"
					>
						{isSignIn ? t("createAccount") : t("signIn")}
					</Link>
				</p>
			</div>

			<div className="text-center text-xs text-balance text-muted-foreground">
				{t("agreePrefix")}{" "}
				<Link
					href={`${marketing}/${locale}/terms-of-service`}
					className="underline underline-offset-4 hover:text-foreground"
				>
					{t("terms")}
				</Link>{" "}
				{t("and")}{" "}
				<Link
					href={`${marketing}/${locale}/privacy-policy`}
					className="underline underline-offset-4 hover:text-foreground"
				>
					{t("privacy")}
				</Link>
				.
			</div>
		</div>
	);
}

function MagicLinkPanel() {
	const t = useTranslations("auth");
	const { mutateAsync, isPending } = useMagicLink();
	const form = useForm<MagicLinkData>({
		resolver: zodResolver(magicLinkSchema),
		defaultValues: INITIAL_MAGIC_LINK_FORM,
	});

	const onSubmit: SubmitHandler<MagicLinkData> = async (data) => {
		try {
			await mutateAsync(data.email);
			toast.success(t("magicLinkSent"));
			form.reset(INITIAL_MAGIC_LINK_FORM);
		} catch (error) {
			toast.error(
				t("genericError", {
					message:
						error instanceof Error
							? error.message
							: "Unknown error",
				}),
			);
		}
	};

	return (
		<Form {...form}>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex flex-col gap-4"
			>
				<FormItem>
					<FormLabel>{t("email")}</FormLabel>
					<FormControl>
						<Input
							type="email"
							autoComplete="email"
							placeholder={t("emailPlaceholder")}
							disabled={isPending}
							{...form.register("email")}
						/>
					</FormControl>
					<FormMessage>
						{form.formState.errors.email?.message}
					</FormMessage>
				</FormItem>
				<Button
					type="submit"
					className="h-11 w-full"
					disabled={isPending}
				>
					{isPending ? (
						<>
							<Loader2 className="size-4 animate-spin" />
							{t("sendingLink")}
						</>
					) : (
						t("sendLink")
					)}
				</Button>
			</form>
		</Form>
	);
}

function OtpPanel({ mode }: { mode: AuthFormMode }) {
	const t = useTranslations("auth");
	const [step, setStep] = useState<"email" | "code">("email");
	const [email, setEmail] = useState("");
	const sendOtp = useSendEmailOtp();
	const verifyOtp = useVerifyEmailOtp();

	const sendForm = useForm<EmailOtpSendData>({
		resolver: zodResolver(emailOtpSendSchema),
		defaultValues: INITIAL_EMAIL_OTP_SEND_FORM,
	});

	const verifyForm = useForm<EmailOtpVerifyData>({
		resolver: zodResolver(emailOtpVerifySchema),
		defaultValues: INITIAL_EMAIL_OTP_VERIFY_FORM,
	});
	const otpValue = useWatch({
		control: verifyForm.control,
		name: "otp",
	});

	const onSend: SubmitHandler<EmailOtpSendData> = async (data) => {
		try {
			await sendOtp.mutateAsync(data.email);
			setEmail(data.email);
			verifyForm.reset({ email: data.email, otp: "" });
			setStep("code");
			toast.success(t("otpSent"));
		} catch (error) {
			toast.error(
				t("genericError", {
					message:
						error instanceof Error
							? error.message
							: "Unknown error",
				}),
			);
		}
	};

	const onVerify: SubmitHandler<EmailOtpVerifyData> = async (data) => {
		try {
			await verifyOtp.mutateAsync(data);
			captureEvent(authSuccessEvent(mode), { method: "email_otp" });
			toast.success(t("otpVerified"));
		} catch (error) {
			toast.error(
				t("genericError", {
					message:
						error instanceof Error
							? error.message
							: "Unknown error",
				}),
			);
		}
	};

	const onResend = async () => {
		try {
			await sendOtp.mutateAsync(email);
			toast.success(t("otpSent"));
		} catch (error) {
			toast.error(
				t("genericError", {
					message:
						error instanceof Error
							? error.message
							: "Unknown error",
				}),
			);
		}
	};

	if (step === "code") {
		return (
			<Form {...verifyForm}>
				<form
					onSubmit={verifyForm.handleSubmit(onVerify)}
					className="flex flex-col gap-4"
				>
					<p className="text-sm text-muted-foreground">
						{t("otpSentTo", { email })}
					</p>
					<FormItem>
						<FormLabel>{t("otpLabel")}</FormLabel>
						<FormControl>
							<InputOTP
								maxLength={6}
								value={otpValue}
								onChange={(value) =>
									verifyForm.setValue("otp", value, {
										shouldValidate: true,
									})
								}
								disabled={verifyOtp.isPending}
							>
								<InputOTPGroup className="w-full justify-between gap-1">
									{Array.from({ length: 6 }).map(
										(_, index) => (
											<InputOTPSlot
												key={index}
												index={index}
												className="h-11 w-11"
											/>
										),
									)}
								</InputOTPGroup>
							</InputOTP>
						</FormControl>
						<FormMessage>
							{verifyForm.formState.errors.otp?.message}
						</FormMessage>
					</FormItem>
					<Button
						type="submit"
						className="h-11 w-full"
						disabled={verifyOtp.isPending}
					>
						{verifyOtp.isPending ? (
							<>
								<Loader2 className="size-4 animate-spin" />
								{t("verifyingOtp")}
							</>
						) : (
							t("verifyOtp")
						)}
					</Button>
					<div className="flex items-center justify-between gap-2 text-sm">
						<button
							type="button"
							className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
							onClick={() => setStep("email")}
							disabled={sendOtp.isPending || verifyOtp.isPending}
						>
							{t("changeEmail")}
						</button>
						<button
							type="button"
							className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
							onClick={onResend}
							disabled={sendOtp.isPending || verifyOtp.isPending}
						>
							{sendOtp.isPending ? t("sending") : t("resendOtp")}
						</button>
					</div>
				</form>
			</Form>
		);
	}

	return (
		<Form {...sendForm}>
			<form
				onSubmit={sendForm.handleSubmit(onSend)}
				className="flex flex-col gap-4"
			>
				<FormItem>
					<FormLabel>{t("email")}</FormLabel>
					<FormControl>
						<Input
							type="email"
							autoComplete="email"
							placeholder={t("emailPlaceholder")}
							disabled={sendOtp.isPending}
							{...sendForm.register("email")}
						/>
					</FormControl>
					<FormMessage>
						{sendForm.formState.errors.email?.message}
					</FormMessage>
				</FormItem>
				<Button
					type="submit"
					className="h-11 w-full"
					disabled={sendOtp.isPending}
				>
					{sendOtp.isPending ? (
						<>
							<Loader2 className="size-4 animate-spin" />
							{t("sending")}
						</>
					) : (
						t("sendOtp")
					)}
				</Button>
			</form>
		</Form>
	);
}
