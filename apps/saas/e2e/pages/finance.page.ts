import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

/** Finance forms: catat pemasukan, catat pengeluaran, cek saldo. */
export class FinancePage {
	constructor(private readonly page: Page) {}

	async gotoPemasukan() {
		await this.page.goto("/pemasukan");
		await expect(
			this.page.getByRole("heading", { name: /^pemasukan$/i }),
		).toBeVisible();
	}

	async gotoPengeluaran() {
		await this.page.goto("/pengeluaran");
		await expect(
			this.page.getByRole("heading", { name: /^pengeluaran$/i }),
		).toBeVisible();
	}

	async gotoDashboard() {
		await this.page.goto("/dashboard");
		await expect(
			this.page.getByRole("heading", { name: /^dashboard$/i }),
		).toBeVisible({ timeout: 30_000 });
	}

	// shortkut: cek prop React untuk tahu form sudah hydrate; ganti ke
	// data-hydrated milik app kalau nanti ada.
	async waitForForm() {
		await this.page.waitForFunction(() => {
			const input = document.querySelector(
				'input[id^="income-"], input[id^="expense-"]',
			);
			return Boolean(
				input && Object.keys(input).some((k) => k.startsWith("__reactProps")),
			);
		});
	}

	/** Fills the "Pemasukan Tambahan" form and saves it. */
	async addIncome({
		description,
		amount,
	}: {
		description: string;
		amount: number;
	}) {
		await this.waitForForm();
		await this.page.getByLabel(/^keterangan$/i).fill(description);
		await this.page.getByLabel(/nominal \(rp\)/i).fill(String(amount));
		await this.page
			.getByRole("button", { name: /simpan pemasukan/i })
			.click();
		// PRD 2.H: the pop-up confirms before saving.
		await this.page
			.getByRole("button", { name: /konfirmasi & simpan/i })
			.click();
		await expect(this.page.getByText(/pemasukan tercatat/i)).toBeVisible();
	}

	/** Fills the "Catat Pengeluaran" form and saves it. */
	async addExpense({
		description,
		amount,
	}: {
		description: string;
		amount: number;
	}) {
		await this.waitForForm();
		await this.page.getByLabel(/^keterangan$/i).fill(description);
		await this.page.getByLabel(/nominal \(rp\)/i).fill(String(amount));
		await this.page
			.getByRole("button", { name: /simpan pengeluaran/i })
			.click();
		// PRD 2.H: the pop-up confirms before saving.
		await this.page
			.getByRole("button", { name: /konfirmasi & simpan/i })
			.click();
		await expect(this.page.getByText(/pengeluaran tercatat/i)).toBeVisible();
	}

	/** True when the given text appears in the history list on this page. */
	async hasRow(text: string) {
		await expect(this.page.getByText(text).first()).toBeVisible({
			timeout: 15_000,
		});
	}

	/** Reads the two balance cards on the dashboard, after the count-up lands. */
	async balance() {
		const cashEl = this.page.getByTestId("balance-cash");
		const transferEl = this.page.getByTestId("balance-transfer");
		await expect(cashEl).not.toHaveAttribute("data-animating", "true", {
			timeout: 15_000,
		});
		const cash = await cashEl.innerText();
		const transfer = await transferEl.innerText();
		return { cash, transfer };
	}
}
