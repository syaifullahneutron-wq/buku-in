// Client Sentry + PostHog init.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/
// https://posthog.com/docs/libraries/next-js

import { initPostHogClient } from "@repo/analytics/client";
import {
	captureRouterTransitionStart,
	initSentryClient,
} from "@repo/monitoring/client";
import { features } from "@repo/shared/features";

if (features.sentry) initSentryClient();
if (features.posthog) initPostHogClient();

export { captureRouterTransitionStart as onRouterTransitionStart };
