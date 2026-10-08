import { expect, test } from "@playwright/test";
import { e2eUser } from "../constants";
import {
	clearMailbox,
	extractMagicLink,
	extractOtp,
	waitForEmailHtml,
} from "../helpers/mailbox";
import { DashboardPage } from "../pages/dashboard.page";
import { SignInPage } from "../pages/sign-in.page";

test.describe("auth sign-in", () => {
	test.beforeEach(async () => {
		await clearMailbox();
	});

	test("sign-in page renders magic link and OTP tabs", async ({ page }) => {
		const signIn = new SignInPage(page);
		await signIn.goto();
		await signIn.waitForReady();
		await expect(page.getByRole("tab", { name: /magic link/i })).toBeVisible();
		await expect(page.getByRole("tab", { name: /^otp$/i })).toBeVisible();
	});

	test("user can sign in with email OTP", async ({ page }) => {
		const signIn = new SignInPage(page);
		const dashboard = new DashboardPage(page);

		await signIn.goto();
		await signIn.waitForReady();
		await signIn.requestOtp(e2eUser.email);

		let otp: string | null = null;
		await expect(async () => {
			const html = await waitForEmailHtml(e2eUser.email, {
				subject: "sign-in code",
			});
			expect(html).toBeTruthy();
			otp = extractOtp(html!);
			expect(otp).toMatch(/^\d{6}$/);
		}).toPass({ timeout: 30_000 });

		await signIn.submitOtp(otp!);
		await dashboard.waitForReady();
	});

	test("user can sign in with magic link", async ({ page }) => {
		const signIn = new SignInPage(page);
		const dashboard = new DashboardPage(page);

		await signIn.goto();
		await signIn.waitForReady();
		await signIn.requestMagicLink(e2eUser.email);

		await expect(async () => {
			const html = await waitForEmailHtml(e2eUser.email, {
				subject: "Magic Link",
			});
			expect(html).toBeTruthy();
			const link = extractMagicLink(html!);
			expect(link).toBeTruthy();
			await page.goto(link!);
		}).toPass({ timeout: 30_000 });

		await dashboard.waitForReady();
	});
});
