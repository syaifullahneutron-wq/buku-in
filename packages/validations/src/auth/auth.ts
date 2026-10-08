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

export type MagicLinkData = z.infer<typeof magicLinkSchema>;
export type EmailOtpSendData = z.infer<typeof emailOtpSendSchema>;
export type EmailOtpVerifyData = z.infer<typeof emailOtpVerifySchema>;
