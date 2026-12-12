import { expect, test } from "@playwright/test";
import { gotoPage } from "../helpers/ui";

test.describe("pengaturan", () => {
	test("simpan profil usaha, sewa, sinkron sewa, dan ekspor data", async ({
		page,
	}) => {
		const businessName = `Buku In E2E ${Date.now()}`;

		await gotoPage(page, "/pengaturan", /^pengaturan$/i);

		await page.getByLabel(/^nama usaha$/i).fill(businessName);
		await page.getByRole("button", { name: /^simpan profil$/i }).click();
		await expect(page.getByText(/profil usaha disimpan/i)).toBeVisible();

		await page.getByLabel(/nominal sewa harian \(rp\)/i).fill("5000");
		await page.getByRole("button", { name: /^simpan sewa$/i }).click();
		await expect(page.getByText(/pengaturan sewa disimpan/i)).toBeVisible();

		await page.getByRole("button", { name: /sinkronkan sekarang/i }).click();
		await expect(page.getByText(/sinkronisasi selesai/i)).toBeVisible();

		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: /ekspor data \(json\)/i }).click();
		await expect(page.getByText(/backup diunduh/i)).toBeVisible();
		const download = await downloadPromise;
		expect(download.suggestedFilename()).toMatch(/^buku-in-backup-.*\.json$/);
	});
});
