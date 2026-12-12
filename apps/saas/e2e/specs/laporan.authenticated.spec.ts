import { expect, test } from "@playwright/test";
import { FinancePage } from "../pages/finance.page";
import { gotoPage } from "../helpers/ui";

test.describe("laporan", () => {
	test("rekap harian muncul dan bisa diekspor CSV", async ({ page }) => {
		const finance = new FinancePage(page);
		const description = `E2E laporan ${Date.now()}`;

		await finance.gotoPemasukan();
		await finance.addIncome({ description, amount: 25_000 });

		await gotoPage(page, "/laporan", /^laporan$/i);
		await expect(page.locator("table tbody tr").first()).toBeVisible();

		const downloadPromise = page.waitForEvent("download");
		await page.getByRole("button", { name: /ekspor csv/i }).click();
		const download = await downloadPromise;
		expect(download.suggestedFilename()).toMatch(/^laporan-.*\.csv$/);
	});
});
