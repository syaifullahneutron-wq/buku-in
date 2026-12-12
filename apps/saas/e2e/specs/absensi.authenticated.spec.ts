import { expect, test } from "@playwright/test";
import { createEmployee } from "../helpers/payroll";
import { gotoPage } from "../helpers/ui";

test.describe("absensi", () => {
	test("buat periode absensi lalu tambah baris kehadiran", async ({ page }) => {
		const employeeName = await createEmployee(page);
		const fileName = `absensi-e2e-${Date.now()}.csv`;

		await gotoPage(page, "/absensi", /^absensi$/i);
		await page.getByLabel(/^nama file$/i).fill(fileName);
		await page.getByRole("button", { name: /^buat periode$/i }).click();
		await expect(page.getByText(/periode absensi dibuat/i)).toBeVisible();

		// The new period is auto-selected after creation.
		await page.getByLabel(/^karyawan$/i).selectOption({ label: employeeName });
		await page.getByLabel(/^jam masuk$/i).fill("08:00");
		await page.getByLabel(/^jam pulang$/i).fill("17:00");
		await page.getByRole("button", { name: /^tambah baris$/i }).click();
		await expect(page.getByText(/baris absensi ditambahkan/i)).toBeVisible();

		const period = page.locator("div.rounded-md.border").filter({
			hasText: fileName,
		});
		await expect(period).toBeVisible();
		await expect(period.getByText(employeeName)).toBeVisible();
		await expect(period.getByText(/hadir/i)).toBeVisible();
	});
});
