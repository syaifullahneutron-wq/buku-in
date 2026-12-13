import { expect, test } from "@playwright/test";
import { createEmployee } from "../helpers/payroll";
import { gotoPage } from "../helpers/ui";

test.describe("absensi", () => {
	test("tambah baris absensi manual pada periode", async ({ page }) => {
		const employeeName = await createEmployee(page);

		// Seed one period through the API so the manual form has a target.
		const res = await page.request.post("/api/payroll/attendance/import", {
			data: {
				fileName: `absensi-e2e-${Date.now()}.xlsx`,
				fileUrl: "manual/e2e.xlsx",
				periodStart: new Date().toISOString(),
				periodEnd: new Date().toISOString(),
			},
		});
		expect(res.ok()).toBeTruthy();

		await gotoPage(page, "/absensi", /^absensi$/i);
		await page.getByLabel(/^karyawan$/i).selectOption({ label: employeeName });
		await page.getByLabel(/^jam masuk$/i).fill("08:00");
		await page.getByLabel(/^jam pulang$/i).fill("17:00");
		await page.getByRole("button", { name: /^tambah baris$/i }).click();
		await expect(page.getByText(/baris absensi ditambahkan/i)).toBeVisible();

		// The history keeps rows from earlier runs, so pin the exact row instead
		// of the whole period card.
		const row = page
			.locator("li")
			.filter({ hasText: employeeName })
			.filter({ hasText: /hadir/i });
		await expect(row.first()).toBeVisible();
	});

	test("template absensi bisa diunduh", async ({ page }) => {
		await gotoPage(page, "/absensi", /^absensi$/i);
		const download = page.waitForEvent("download");
		await page.getByRole("button", { name: /unduh template excel/i }).click();
		expect((await download).suggestedFilename()).toBe("template-absensi.xlsx");
	});
});
