import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { paths } from "../constants";

export class DashboardPage {
	constructor(private readonly page: Page) {}

	async goto() {
		await this.page.goto(paths.dashboard);
	}

	async waitForReady() {
		await expect(
			this.page.getByRole("heading", { name: /^dashboard$/i }),
		).toBeVisible({ timeout: 30_000 });
	}
}
