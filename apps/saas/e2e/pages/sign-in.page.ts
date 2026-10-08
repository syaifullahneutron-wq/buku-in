import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { paths } from "../constants";

export class SignInPage {
	constructor(private readonly page: Page) {}

	async goto() {
		await this.page.goto(paths.signIn);
	}

	async waitForReady() {
		await expect(
			this.page.getByRole("heading", { name: /welcome back/i }),
		).toBeVisible();
	}

	async selectTab(tab: "magic-link" | "otp") {
		const name = tab === "magic-link" ? /magic link/i : /^otp$/i;
		await this.page.getByRole("tab", { name }).click();
	}

	async requestMagicLink(email: string) {
		await this.selectTab("magic-link");
		await this.page.getByLabel(/^email$/i).fill(email);
		await this.page
			.getByRole("button", { name: /send magic link/i })
			.click();
	}

	async requestOtp(email: string) {
		await this.selectTab("otp");
		await this.page.getByLabel(/^email$/i).fill(email);
		await this.page.getByRole("button", { name: /send code/i }).click();
	}

	async submitOtp(otp: string) {
		await expect(
			this.page.getByText(/we sent a code to/i),
		).toBeVisible();
		const otpInput = this.page.getByRole("textbox", {
			name: /one-time code/i,
		});
		await otpInput.click();
		await otpInput.fill(otp);
		await Promise.all([
			this.page.waitForURL(/\/(dashboard|onboarding)/, {
				timeout: 30_000,
			}),
			this.page.getByRole("button", { name: /verify code/i }).click(),
		]);
	}
}
