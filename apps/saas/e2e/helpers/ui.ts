import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

/**
 * Waits until React has hydrated the page content. Filling a field before that
 * loses the value, so every form-driven spec calls this first.
 */
export async function waitForHydration(page: Page) {
	await page.waitForFunction(() => {
		const section = document.querySelector("section");
		return Boolean(
			section && Object.keys(section).some((k) => k.startsWith("__reactProps")),
		);
	});
}

/** Opens a dashboard page, waits for its heading and React hydration. */
export async function gotoPage(page: Page, path: string, heading: RegExp) {
	await page.goto(path);
	await expect(page.getByRole("heading", { name: heading })).toBeVisible({
		timeout: 30_000,
	});
	await waitForHydration(page);
}
