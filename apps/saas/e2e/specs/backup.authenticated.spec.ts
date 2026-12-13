import { expect, test } from "@playwright/test";
import { gotoPage } from "../helpers/ui";

test.describe("backup", () => {
	test("buat backup lalu pulihkan datanya", async ({ page }) => {
		await gotoPage(page, "/backup", /^backup & restore$/i);

		await page.getByRole("button", { name: /^buat backup sekarang$/i }).click();
		await expect(page.getByText(/backup dibuat/i)).toBeVisible();

		const row = page.locator("tr").filter({ hasText: /manual/i }).first();
		await expect(row).toBeVisible();

		page.on("dialog", (dialog) => dialog.accept());
		await row.getByRole("button", { name: /^restore$/i }).click();
		await expect(page.getByText(/data berhasil dipulihkan/i)).toBeVisible();

		// The shop still opens after its data was replaced by the snapshot.
		await gotoPage(page, "/dashboard", /^dashboard$/i);
	});
});
