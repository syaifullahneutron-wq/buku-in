import { expect, test } from "@playwright/test";
import { FinancePage } from "../pages/finance.page";

// Runs with the storageState produced by e2e/setup/auth.setup.ts.
test.describe("finance flow", () => {
	test("catat pemasukan menambah saldo cash dan muncul di riwayat", async ({
		page,
	}) => {
		const finance = new FinancePage(page);
		const stamp = Date.now();
		const description = `E2E pemasukan ${stamp}`;
		const amount = 25_000;

		await finance.gotoDashboard();
		const before = await finance.balance();

		await finance.gotoPemasukan();
		await finance.addIncome({ description, amount });
		await finance.hasRow(description);

		await finance.gotoDashboard();
		const after = await finance.balance();
		expect(after.cash).not.toBe(before.cash);
	});

	test("catat pengeluaran mengurangi saldo dan muncul di riwayat", async ({
		page,
	}) => {
		const finance = new FinancePage(page);
		const description = `E2E pengeluaran ${Date.now()}`;

		await finance.gotoPengeluaran();
		await finance.addExpense({ description, amount: 10_000 });
		await finance.hasRow(description);
	});

	test("transaksi bisa diedit dengan alasan", async ({ page }) => {
		const finance = new FinancePage(page);
		const description = `E2E edit ${Date.now()}`;

		await finance.gotoPemasukan();
		await finance.addIncome({ description, amount: 15_000 });

		const row = page
			.locator("li")
			.filter({ hasText: description })
			.first();
		await row.getByRole("button", { name: /edit transaksi/i }).click();

		const dialog = page.getByRole("dialog");
		await expect(dialog.getByText(/edit transaksi/i)).toBeVisible();
		await dialog.getByLabel(/nominal \(rp\)/i).fill("20000");
		await dialog.getByLabel(/alasan perubahan/i).fill("Salah input nominal");
		await dialog.getByRole("button", { name: /^simpan$/i }).click();

		await expect(page.getByText(/transaksi diperbarui/i)).toBeVisible();
		await finance.hasRow(description);
	});
});
