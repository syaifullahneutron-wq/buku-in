import { expect, test } from "@playwright/test";
import { gotoPage } from "../helpers/ui";

// Runs with the owner storageState from e2e/setup/auth.setup.ts.
test.describe("karyawan", () => {
	test("tambah karyawan lalu nonaktifkan", async ({ page }) => {
		const fullName = `E2E Karyawan ${Date.now()}`;

		await gotoPage(page, "/karyawan", /^karyawan$/i);
		await page.getByLabel(/^nama lengkap$/i).fill(fullName);
		await page.getByLabel(/^jabatan$/i).fill("Operator cetak");
		await page.getByLabel(/gaji pokok \(rp\)/i).fill("3500000");
		await page.getByRole("button", { name: /^tambah$/i }).click();

		await expect(page.getByText(/karyawan ditambahkan/i)).toBeVisible();

		const row = page.locator("li").filter({ hasText: fullName }).first();
		await expect(row).toBeVisible();
		await expect(row.getByText(/rp\s*3\.500\.000/i)).toBeVisible();

		await row.getByRole("button", { name: /^nonaktifkan$/i }).click();
		await expect(
			row.getByRole("button", { name: /^aktifkan$/i }),
		).toBeVisible();
	});
});
