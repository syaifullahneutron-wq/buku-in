import { expect, test } from "@playwright/test";
import { gotoPage } from "../helpers/ui";

test.describe("manajemen admin", () => {
	test("hapus akses admin menyembunyikan akun dari daftar", async ({ page }) => {
		const stamp = Date.now();
		const name = `Admin E2E ${stamp}`;
		const res = await page.request.post("/api/business-settings/admins", {
			data: {
				name,
				username: `admin${stamp}`,
				email: `admin${stamp}@buku-in.local`,
			},
		});
		expect(res.ok()).toBeTruthy();

		await gotoPage(page, "/manajemen-admin", /^manajemen admin$/i);
		const row = page.locator("li", { hasText: name });
		await expect(row).toBeVisible();
		await row.getByRole("button", { name: /hapus akses/i }).click();
		await page
			.getByRole("dialog")
			.getByRole("button", { name: /hapus akses/i })
			.click();
		await expect(page.getByText(/akses admin dihapus/i)).toBeVisible();
		await expect(page.locator("li", { hasText: name })).toHaveCount(0);
	});
});