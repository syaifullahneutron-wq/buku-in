import { expect, test } from "@playwright/test";
import { gotoPage } from "../helpers/ui";

test.describe("kategori", () => {
	test("tambah kategori pemasukan", async ({ page }) => {
		const name = `E2E Kategori ${Date.now()}`;

		await gotoPage(page, "/kategori", /^kategori$/i);
		await page.getByLabel(/^nama kategori$/i).fill(name);
		await page.getByRole("button", { name: /^tambah$/i }).click();
		await expect(page.getByText(/kategori ditambahkan/i)).toBeVisible();
		await expect(page.getByText(name)).toBeVisible();
	});
});
