/**
 * Client-only Sentry helpers and init.
 * Do not import this from edge/server instrumentation.
 */
import {
	captureRouterTransitionStart,
	init,
	replayIntegration,
} from "@sentry/nextjs";
import { IS_SENTRY_ACTIVE } from "./constants";
export { captureRouterTransitionStart };

function getDsn(): string | undefined {
	const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
	return dsn || undefined;
}

function getTracesSampleRate(): number {
	return process.env.NODE_ENV === "production" ? 0.1 : 1;
}

export function initSentryClient(): void {
	if (!IS_SENTRY_ACTIVE) {
		return;
	}

	const dsn = getDsn();

	init({
		dsn,
		tracesSampleRate: getTracesSampleRate(),
		enableLogs: true,
		sendDefaultPii: true,
		integrations: dsn ? [replayIntegration()] : [],
		replaysSessionSampleRate:
			process.env.NODE_ENV === "production" ? 0.1 : 1,
		replaysOnErrorSampleRate: 1.0,
	});
}
