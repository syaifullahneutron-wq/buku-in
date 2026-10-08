import { init, type NodeOptions } from "@sentry/nextjs";
import { IS_SENTRY_ACTIVE } from "./constants";

export type SentryRuntime = "client" | "server" | "edge";

type CreateSentryInitOptionsArgs = {
	runtime: SentryRuntime;
};

function getDsn(): string | undefined {
	const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
	return dsn || undefined;
}

function getTracesSampleRate(): number {
	return process.env.NODE_ENV === "production" ? 0.1 : 1;
}

/**
 * Shared Sentry.init options for server and edge.
 * Client init (with Replay) lives in `@repo/monitoring/client`.
 */
export function createSentryInitOptions({
	runtime: _runtime,
}: CreateSentryInitOptionsArgs): NodeOptions {
	return {
		dsn: getDsn(),
		tracesSampleRate: getTracesSampleRate(),
		enableLogs: true,
		sendDefaultPii: true,
	};
}

export function initSentry(runtime: Exclude<SentryRuntime, "client">): void {
	if (!IS_SENTRY_ACTIVE) {
		return;
	}
	init(createSentryInitOptions({ runtime }));
}
