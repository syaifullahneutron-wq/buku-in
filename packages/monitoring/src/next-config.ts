import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";
import { features } from "@repo/shared/features";

const defaultSentryBuildOptions = {
	org: "hilmirfs-org",
	project: "javascript-nextjs",
	silent: !process.env.CI,
	widenClientFileUpload: true,
	tunnelRoute: "/monitoring",
	webpack: {
		automaticVercelMonitors: true,
		treeshake: {
			removeDebugLogging: true,
		},
	},
} as const;

/**
 * Wraps a Next.js config with Sentry build instrumentation
 * (source maps, tunnel rewrite, Vercel cron monitors).
 */
export function withMonitoring(nextConfig: NextConfig) {
	if (!features.sentry || !process.env.NEXT_PUBLIC_SENTRY_DSN?.trim()) {
		return nextConfig;
	}
	return withSentryConfig(nextConfig, defaultSentryBuildOptions);
}
