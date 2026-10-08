import { features } from "@repo/shared/features";
export const PHASE_PRODUCTION_BUILD = "phase-production-build";

export const IS_SENTRY_ACTIVE =
	features.sentry && Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN?.trim());

export const IS_DEVELOPMENT = process.env.NODE_ENV === "development";

export const SEVERITY_LEVELS = {
	FATAL: "fatal",
	ERROR: "error",
	WARNING: "warning",
	INFO: "info",
	DEBUG: "debug",
	SUCCESS: "success",
} as const;

export const BREADCRUMB_CATEGORY = {
	AUTH: "auth",
	ADMIN: "admin",
	NAVIGATION: "navigation",
	LIFECYCLE: "lifecycle",
	API: "api",
	VALIDATION: "validation",
	FORM: "form",
	STATE: "state",
	USER_ACTION: "user.action",
	ERROR: "error",
	DATABASE: "database",
	PAYMENT: "payment",
	CONFIGURATION: "configuration",
	EMAIL: "email",
	COMPONENT: "component",
	STATE_CHANGE: "state.change",
	PROCESSING: "processing",
	UI: "ui",
	ONBOARDING: "onboarding",
	SUBSCRIPTION: "subscription",
	WEBHOOK_HANDLERS: "webhook-handlers",
} as const;

export const UNKNOWN_FUNCTION = "unknown";

export const PAGE_SUFFIX = "page";

export const EXTRA_SET_PREFIX = "[Sentry - Extra Set]: ";

export const TAG_SET_PREFIX = "[Sentry - Tag Set]: ";

export const USER_SET_PREFIX = "[Sentry - User Set]:";

export const LOGGER_PREFIX = "[Sentry Logger - ";

export const LOGGER_SUFFIX = "]: ";

export const LOGGER_EXTRA_SUFFIX = " ";
