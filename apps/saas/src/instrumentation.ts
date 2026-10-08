/**
 * Edge/server instrumentation entry.
 * Use a named import only — `import * as Sentry` on the edge build makes
 * Turbopack require client-only exports like captureRouterTransitionStart.
 */
import { captureRequestError } from "@sentry/nextjs";

export async function register() {
	if (process.env.NEXT_RUNTIME === "nodejs") {
		await import("../sentry.server.config");
	}

	if (process.env.NEXT_RUNTIME === "edge") {
		await import("../sentry.edge.config");
	}
}

export const onRequestError = captureRequestError;
