import { expect, test } from "@playwright/test";
import { baseURL, e2eUser } from "../constants";
import { clearMailbox, extractMagicLink, waitForEmailHtml } from "../helpers/mailbox";

test.describe("auth password reset", () => {
	test.beforeEach(async () => {
		await clearMailbox();
	});

	test("reset link sets a new password that works for sign-in", async ({
		page,
		request,
	}) => {
		const response = await request.post("/api/auth/request-password-reset", {
			data: { email: e2eUser.email, redirectTo: `${baseURL}/reset-password` },
		});
		expect(response.ok()).toBeTruthy();

		let link: string | null = null;
		await expect(async () => {
			const html = await waitForEmailHtml(e2eUser.email, {
				subject: "Set your BUKU-IN password",
			});
			link = html ? extractMagicLink(html) : null;
			expect(link).toBeTruthy();
		}).toPass({ timeout: 30_000 });

		// The auth route redirects the emailed link to the form with a token.
		await page.goto(link!);
		await expect(page).toHaveURL(/\/reset-password\?token=/);

		const password = `e2e-pass-${Date.now()}`;
		await page.getByLabel(/kata sandi baru/i).fill(password);
		await page.getByLabel(/ulangi kata sandi/i).fill(password);
		await page.getByRole("button", { name: /simpan kata sandi/i }).click();
		await expect(page.getByText(/kata sandi tersimpan/i)).toBeVisible();

		const signIn = await request.post("/api/auth/sign-in/email", {
			data: { email: e2eUser.email, password },
		});
		expect(signIn.ok()).toBeTruthy();
	});
});