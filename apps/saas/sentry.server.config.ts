// Server Sentry init — options come from @repo/monitoring.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import { initSentry } from "@repo/monitoring/config";

initSentry("server");
