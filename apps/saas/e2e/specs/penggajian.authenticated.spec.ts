import { expect, test } from "@playwright/test";
import { createEmployee } from "../helpers/payroll";
import { gotoPage } from "../helpers/ui";

test.describe("penggajian", () => {
	test("buat periode gaji lalu bayar", async ({ page }) => {
		await createEmployee(page);

		await gotoPage(page, "/penggajian", /^penggajian$/i);
		await page.getByRole("button", { name: /^buat periode$/i }).click();
		await expect(page.getByText(/periode penggajian dibuat/i)).toBeVisible();

		const payButtons = page.getByRole("button", { name: /^bayar$/i });
		const drafts = await payButtons.count();
		expect(drafts).toBeGreaterThan(0);

		await payButtons.first().click();
		await expect(page.getByText(/gaji dibayarkan/i)).toBeVisible();
		await expect(payButtons).toHaveCount(drafts - 1);
	});
});
