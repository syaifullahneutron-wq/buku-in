import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { gotoPage } from "./ui";

/**
 * Creates one fresh active employee with a paid salary and returns its name.
 * Payroll periods pick up every active employee, so each spec owns its own row.
 */
export async function createEmployee(page: Page) {
	const fullName = `E2E Karyawan ${Date.now()}`;

	// Payroll periods pick up every active employee, so stale rows from earlier
	// runs would make "Buat Periode" slow enough to time out. Retire them first.
	const list = await page.request.get("/api/payroll/employees").then((r) => r.json());
	const stale = (list.employees ?? list).filter(
		(e: { fullName: string; status: string }) =>
			e.fullName.startsWith("E2E Karyawan") && e.status === "ACTIVE",
	);
	for (const employee of stale) {
		await page.request.patch(`/api/payroll/employees/${employee.id}`, {
			data: { status: "INACTIVE" },
		});
	}

	await gotoPage(page, "/karyawan", /^karyawan$/i);
	await page.getByLabel(/^nama lengkap$/i).fill(fullName);
	await page.getByLabel(/^jabatan$/i).fill("Operator cetak");
	await page.getByLabel(/gaji pokok \(rp\)/i).fill("3000000");
	await page.getByRole("button", { name: /^tambah$/i }).click();
	await expect(page.getByText(/karyawan ditambahkan/i)).toBeVisible();

	return fullName;
}
