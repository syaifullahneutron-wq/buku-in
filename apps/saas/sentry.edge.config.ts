// Edge Sentry init — keep this file free of `@repo/monitoring` app helpers.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import { init } from "@sentry/nextjs";
import { IS_SENTRY_ACTIVE } from "@repo/monitoring";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || undefined;

if (IS_SENTRY_ACTIVE) {
	init({
		dsn,
		tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1,
		enableLogs: true,
		sendDefaultPii: true,
	});
}
