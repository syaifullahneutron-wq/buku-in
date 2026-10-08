export const sharedConfig = {
	test: {
		environment: "node" as const,
		passWithNoTests: true,
		include: ["src/**/*.{test,spec}.{ts,tsx}"],
		reporters: ["default"] as string[],
		coverage: {
			provider: "istanbul" as const,
			reporter: ["text", "html", "json"] as string[],
			reportsDirectory: "coverage/report",
		},
	},
};

export { baseConfig } from "./configs/base-config.js";
export { uiConfig } from "./configs/ui-config.js";
