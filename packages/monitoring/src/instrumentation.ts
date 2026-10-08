/**
 * Edge/server-safe instrumentation helpers.
 * Keep this file free of client-only Sentry APIs (e.g. captureRouterTransitionStart, replay).
 */
export { captureRequestError } from "@sentry/nextjs";
