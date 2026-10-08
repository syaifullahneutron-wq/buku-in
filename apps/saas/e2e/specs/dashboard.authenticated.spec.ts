import { test } from "@playwright/test";
import { DashboardPage } from "../pages/dashboard.page";

test("authenticated user can open the dashboard", async ({ page }) => {
	const dashboard = new DashboardPage(page);
	await dashboard.goto();
	await dashboard.waitForReady();
});
