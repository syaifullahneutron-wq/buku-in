import { expect, test as setup } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { authStatePath, ownerUser } from "../constants";
import {
	clearMailbox,
	extractOtp,
	waitForEmailHtml,
} from "../helpers/mailbox";
import { DashboardPage } from "../pages/dashboard.page";
import { SignInPage } from "../pages/sign-in.page";

setup("authenticate via email OTP", async ({ page }) => {
	fs.mkdirSync(path.dirname(authStatePath), { recursive: true });
	await clearMailbox();

	const signIn = new SignInPage(page);
	const dashboard = new DashboardPage(page);

	await signIn.goto();
	await signIn.waitForReady();
	await signIn.requestOtp(ownerUser.email);

	let otp: string | null = null;
	await expect(async () => {
		const html = await waitForEmailHtml(ownerUser.email, {
			subject: "sign-in code",
		});
		expect(html).toBeTruthy();
		otp = extractOtp(html!);
		expect(otp).toMatch(/^\d{6}$/);
	}).toPass({ timeout: 30_000 });

	await signIn.submitOtp(otp!);
	await dashboard.waitForReady();
	await page.context().storageState({ path: authStatePath });
});
