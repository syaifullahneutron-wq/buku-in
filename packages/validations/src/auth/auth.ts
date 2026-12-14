import { z } from "zod";

export const magicLinkSchema = z.object({
	email: z.email({ error: "Invalid email address" }).min(1, "Email is required"),
});

export const emailOtpSendSchema = z.object({
	email: z.email({ error: "Invalid email address" }).min(1, "Email is required"),
});

export const emailOtpVerifySchema = z.object({
	email: z.email({ error: "Invalid email address" }).min(1, "Email is required"),
	otp: z
		.string()
		.trim()
		.length(6, "Code must be 6 digits")
		.regex(/^\d{6}$/, "Code must be 6 digits"),
});

export const usernamePasswordSchema = z.object({
	// Also accepts an email (the Owner signs in with one), so the cap is a
	// mailbox limit rather than a username limit.
	username: z.string().min(3, "Username minimal 3 karakter").max(254),
	password: z.string().min(8, "Password minimal 8 karakter").max(100),
});

export type MagicLinkData = z.infer<typeof magicLinkSchema>;
export type EmailOtpSendData = z.infer<typeof emailOtpSendSchema>;
export type EmailOtpVerifyData = z.infer<typeof emailOtpVerifySchema>;
export type UsernamePasswordData = z.infer<typeof usernamePasswordSchema>;
