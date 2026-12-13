import { expect, test } from "@playwright/test";
import { createEmployee } from "../helpers/payroll";
import { gotoPage } from "../helpers/ui";

test.describe("penggajian", () => {
	test("buat periode gaji, ajukan, lalu bayar", async ({ page }) => {
		await createEmployee(page);

		await gotoPage(page, "/penggajian", /^penggajian$/i);
		await page.getByRole("button", { name: /^buat periode$/i }).click();
		await expect(page.getByText(/periode penggajian dibuat/i)).toBeVisible();

		const submitButtons = page.getByRole("button", { name: /^ajukan$/i });
		const drafts = await submitButtons.count();
		expect(drafts).toBeGreaterThan(0);

		await submitButtons.first().click();
		await expect(page.getByText(/periode diajukan untuk pembayaran/i)).toBeVisible();

		const payButtons = page.getByRole("button", { name: /^bayar$/i });
		await payButtons.first().click();
		await expect(page.getByText(/gaji dibayarkan/i)).toBeVisible();
	});
});
