import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { gotoPage } from "./ui";

/**
 * Creates one fresh active employee with a paid salary and returns its name.
 * Payroll periods pick up every active employee, so each spec owns its own row.
 */
export async function createEmployee(page: Page) {
	const fullName = `E2E Karyawan ${Date.now()}`;

	await gotoPage(page, "/karyawan", /^karyawan$/i);
	await page.getByLabel(/^nama lengkap$/i).fill(fullName);
	await page.getByLabel(/^jabatan$/i).fill("Operator cetak");
	await page.getByLabel(/gaji pokok \(rp\)/i).fill("3000000");
	await page.getByRole("button", { name: /^tambah$/i }).click();
	await expect(page.getByText(/karyawan ditambahkan/i)).toBeVisible();

	return fullName;
}
