import { expect, test } from "@playwright/test";
import { createEmployee } from "../helpers/payroll";
import { gotoPage } from "../helpers/ui";

test.describe("penggajian", () => {
	test("buat periode, ubah komponen, bayar, batalkan, lalu cetak slip", async ({
		page,
	}) => {
		const employeeName = await createEmployee(page);

		await gotoPage(page, "/penggajian", /^penggajian$/i);
		await page.getByRole("button", { name: /^buat periode$/i }).click();
		await expect(page.getByText(/periode penggajian dibuat/i)).toBeVisible();

		// Draft: the Owner can still change each component.
		await page.getByRole("button", { name: /^ubah$/i }).first().click();
		await page.getByLabel(/bonus ketepatan waktu/i).fill("10000");
		await page.getByRole("button", { name: /^simpan$/i }).click();
		await expect(page.getByText(/komponen gaji disimpan/i)).toBeVisible();

		// The list refetches after saving, so wait for the Draft row to settle.
		const submitButtons = page.getByRole("button", { name: /^ajukan$/i });
		await expect(submitButtons.first()).toBeVisible();
		await submitButtons.first().click();
		await expect(page.getByText(/periode diajukan untuk pembayaran/i)).toBeVisible();

		await page.getByRole("button", { name: /^bayar$/i }).first().click();
		await expect(page.getByText(/gaji dibayarkan/i)).toBeVisible();

		// Paid: cancelling restores the balance and returns the period to Draft.
		await page
			.getByRole("button", { name: /^batalkan pembayaran$/i })
			.first()
			.click();
		await page.getByLabel(/^alasan$/i).fill("Uji pembatalan");
		await page.getByRole("button", { name: /^batalkan$/i }).click();
		await expect(page.getByText(/pembayaran gaji dibatalkan/i)).toBeVisible();

		// PRD 3.J: printable slip with the component breakdown.
		await page.getByRole("link", { name: /^slip$/i }).first().click();
		await expect(page.getByRole("heading", { name: /slip gaji/i })).toBeVisible();
		await expect(page.getByText(employeeName).first()).toBeVisible();
		await expect(page.getByText(/gaji bersih/i).first()).toBeVisible();
	});
});