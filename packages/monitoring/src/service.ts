import {
	addBreadcrumb as sentryAddBreadcrumb,
	captureException,
	logger as sentryLogger,
	setExtra as sentrySetExtra,
	setTag as sentrySetTag,
	setUser as sentrySetUser,
	withScope,
	type SeverityLevel,
	type User,
} from "@sentry/nextjs";

import {
	IS_SENTRY_ACTIVE,
	IS_DEVELOPMENT,
	SEVERITY_LEVELS,
	EXTRA_SET_PREFIX,
	TAG_SET_PREFIX,
	USER_SET_PREFIX,
	LOGGER_PREFIX,
	LOGGER_SUFFIX,
	LOGGER_EXTRA_SUFFIX,
} from "./constants";
import type { BreadcrumbCategory, ExtraContext } from "./types";

/**
 * Sets extra, non-indexed data for Sentry.
 */
export function setExtra({
	key,
	value,
}: {
	key: string;
	value: unknown;
}): void {
	if (IS_SENTRY_ACTIVE) {
		sentrySetExtra(key, value);
	}

	if (IS_DEVELOPMENT) {
		console.log(EXTRA_SET_PREFIX + key + "= ", value);
	}
}

/**
 * Sets a tag for Sentry. Tags are key/value pairs that can be used for filtering issues.
 */
export function setTag({ key, value }: { key: string; value: string }): void {
	if (IS_SENTRY_ACTIVE) {
		sentrySetTag(key, value);
	}

	if (IS_DEVELOPMENT) {
		console.log(TAG_SET_PREFIX + key + "=" + value);
	}
}

/**
 * Sets user information for Sentry. Pass null to clear user data.
 */
export function setUser({ user }: { user: User | null }): void {
	if (IS_SENTRY_ACTIVE) {
		sentrySetUser(user);
	}

	if (IS_DEVELOPMENT) {
		console.log(USER_SET_PREFIX, user);
	}
}

function addLog({
	level,
	message,
	extra,
}: {
	level: (typeof SEVERITY_LEVELS)[keyof typeof SEVERITY_LEVELS];
	message: string;
	extra: ExtraContext;
}): void {
	if (IS_DEVELOPMENT) {
		const extraString = extra
			? LOGGER_EXTRA_SUFFIX + JSON.stringify(extra)
			: "";

		console.log(
			LOGGER_PREFIX + level + LOGGER_SUFFIX + message + extraString + "\n",
		);
	}

	if (IS_SENTRY_ACTIVE && sentryLogger) {
		switch (level) {
			case SEVERITY_LEVELS.FATAL:
				sentryLogger.fatal(message, extra);
				break;
			case SEVERITY_LEVELS.ERROR:
				sentryLogger.error(message, extra);
				break;
			case SEVERITY_LEVELS.WARNING:
				sentryLogger.warn(message, extra);
				break;
			case SEVERITY_LEVELS.INFO:
				sentryLogger.info(message, extra);
				break;
			case SEVERITY_LEVELS.DEBUG:
				sentryLogger.debug(message, extra);
				break;
			default:
				sentryLogger.info(message, extra);
				break;
		}
	}
}

/**
 * Adds a breadcrumb to Sentry.
 */
export function addBreadcrumb({
	level,
	category,
	message,
	context,
}: {
	level: (typeof SEVERITY_LEVELS)[keyof typeof SEVERITY_LEVELS];
	category: BreadcrumbCategory;
	message: string;
	context: { [key: string]: unknown; timestamp: number };
}): void {
	addLog({
		level,
		message,
		extra: {
			category,
			...context,
		},
	});

	if (IS_SENTRY_ACTIVE) {
		let severityLevel = level as SeverityLevel;

		if (level === SEVERITY_LEVELS.SUCCESS) {
			severityLevel = "info" as SeverityLevel;
		}

		sentryAddBreadcrumb({
			level: severityLevel,
			category,
			message,
			data: context,
			timestamp: context.timestamp,
		});
	}
}

/**
 * Captures an exception/error and sends it to Sentry.
 */
export function addException({
	category,
	message,
	error,
	context,
}: {
	category: BreadcrumbCategory;
	message: string;
	error: unknown;
	context: ExtraContext;
}): void {
	const level = SEVERITY_LEVELS.ERROR;

	const exception =
		error instanceof Error
			? error
			: new Error(
					typeof error === "string"
						? error
						: "An unknown server error occurred.",
				);

	const extra = {
		...context,
		error:
			error instanceof Error
				? error.message
				: typeof error === "string"
					? error
					: String(error),
		timestamp: Date.now(),
	};

	addBreadcrumb({
		level,
		category,
		message,
		context: extra,
	});

	if (IS_SENTRY_ACTIVE) {
		captureException(exception, {
			level,
			contexts: {
				monitoring: {
					message,
					category,
					...context,
				},
			},
		});
	}
}

export const withSentryScope = withScope;
