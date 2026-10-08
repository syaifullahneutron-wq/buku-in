import { defineConfig, devices } from "@playwright/test";
import "./e2e/env";
import { authStatePath, baseURL } from "./e2e/constants";

const isCI = Boolean(process.env.CI);
const skipWebServer = Boolean(process.env.E2E_BASE_URL);

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: false,
	forbidOnly: isCI,
	retries: isCI ? 2 : 0,
	workers: 1,
	timeout: 60_000,
	reporter: [["list"], ["html", { outputFolder: "e2e/playwright-report" }]],
	globalSetup: "./e2e/setup/global-setup.ts",
	outputDir: "e2e/test-results",
	use: {
		baseURL,
		trace: "on-first-retry",
		screenshot: "only-on-failure",
		video: "retain-on-failure",
	},
	projects: [
		{
			name: "chromium-setup",
			testMatch: /setup\/.*\.setup\.ts/,
			use: { ...devices["Desktop Chrome"] },
		},
		{
			name: "chromium",
			testMatch: /specs\/.*\.spec\.ts/,
			testIgnore: /authenticated/,
			use: { ...devices["Desktop Chrome"] },
			dependencies: ["chromium-setup"],
		},
		{
			name: "chromium-authenticated",
			testMatch: /specs\/.*\.authenticated\.spec\.ts/,
			use: {
				...devices["Desktop Chrome"],
				storageState: authStatePath,
			},
			dependencies: ["chromium-setup"],
		},
	],
	webServer: skipWebServer
		? undefined
		: {
				command:
					"dotenv -e ../../.env -- sh -c 'export NODE_ENV=production; pnpm build && pnpm start'",
				cwd: process.cwd(),
				url: `${baseURL}/api/status`,
				reuseExistingServer: !isCI,
				timeout: 300_000,
			},
});
