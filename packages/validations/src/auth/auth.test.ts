import { describe, expect, it } from "vitest";
import {
	emailOtpSendSchema,
	emailOtpVerifySchema,
	magicLinkSchema,
	usernamePasswordSchema,
} from "./auth";

describe("magicLinkSchema", () => {
	it("accepts a valid email", () => {
		const result = magicLinkSchema.safeParse({ email: "user@example.com" });
		expect(result.success).toBe(true);
	});

	it("rejects an empty email", () => {
		const result = magicLinkSchema.safeParse({ email: "" });
		expect(result.success).toBe(false);
	});

	it("rejects an invalid email", () => {
		const result = magicLinkSchema.safeParse({ email: "not-an-email" });
		expect(result.success).toBe(false);
	});
});

describe("usernamePasswordSchema", () => {
	it("accepts an email in the username field", () => {
		const result = usernamePasswordSchema.safeParse({
			username: "owner@example.com",
			password: "rahasia-uji-123",
		});
		expect(result.success).toBe(true);
	});
});

describe("emailOtpSendSchema", () => {
	it("accepts a valid email", () => {
		const result = emailOtpSendSchema.safeParse({
			email: "user@example.com",
		});
		expect(result.success).toBe(true);
	});
});

describe("emailOtpVerifySchema", () => {
	it("accepts a valid email and 6-digit OTP", () => {
		const result = emailOtpVerifySchema.safeParse({
			email: "user@example.com",
			otp: "123456",
		});
		expect(result.success).toBe(true);
	});

	it("rejects a non-numeric OTP", () => {
		const result = emailOtpVerifySchema.safeParse({
			email: "user@example.com",
			otp: "abcdef",
		});
		expect(result.success).toBe(false);
	});

	it("rejects an OTP that is not 6 digits", () => {
		const result = emailOtpVerifySchema.safeParse({
			email: "user@example.com",
			otp: "12345",
		});
		expect(result.success).toBe(false);
	});
});
