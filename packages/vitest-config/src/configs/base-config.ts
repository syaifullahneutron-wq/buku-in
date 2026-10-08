import { defineConfig } from "vitest/config";

export const baseConfig = defineConfig({
	test: {
		environment: "node",
		passWithNoTests: true,
		include: ["src/**/*.{test,spec}.{ts,tsx}"],
		reporters: ["default", "blob"],
		outputFile: {
			blob: "coverage/blob/report.json",
		},
		coverage: {
			provider: "istanbul",
			reporter: ["text", "html", "json"],
			reportsDirectory: "coverage/report",
		},
	},
});
