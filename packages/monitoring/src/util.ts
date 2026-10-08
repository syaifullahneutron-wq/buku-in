import {
	SEVERITY_LEVELS,
	PHASE_PRODUCTION_BUILD,
	BREADCRUMB_CATEGORY,
	UNKNOWN_FUNCTION,
	PAGE_SUFFIX,
} from "./constants";
import { addBreadcrumb, addException } from "./service";
import type { BreadcrumbCategory } from "./types";

export function getCallerFunctionName(): string {
	const { stack } = new Error();
	const callerLine = stack?.split("\n")[3];
	const match = callerLine?.match(/at\s+(?:\w+\.)?(\w+)/);

	return match?.[1] || UNKNOWN_FUNCTION;
}

/**
 * Logging wrapper for breadcrumbs.
 */
export function breadCrumbLogging({
	level = SEVERITY_LEVELS.INFO,
	category,
	component,
	context,
}: {
	level?: (typeof SEVERITY_LEVELS)[keyof typeof SEVERITY_LEVELS];
	category: BreadcrumbCategory;
	component: string;
	context?: { [key: string]: unknown };
}): void {
	if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
		return;
	}

	const action = getCallerFunctionName();
	const message = component + "." + action + "." + level;

	addBreadcrumb({
		level,
		category,
		message,
		context: {
			...context,
			timestamp: Date.now(),
		},
	});
}

export function errorLogging({
	component,
	error,
	context,
}: {
	component: string;
	error: unknown;
	context?: { [key: string]: unknown };
}): void {
	if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
		return;
	}

	const action = getCallerFunctionName();
	const message = component + "." + action;

	addException({
		category: BREADCRUMB_CATEGORY.ERROR,
		message,
		error,
		context: context ?? {},
	});
}

/**
 * Logging wrapper for page navigation breadcrumbs.
 */
export function pageLogging({ component }: { component: string }): void {
	if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
		return;
	}

	const message = component + "." + PAGE_SUFFIX;

	addBreadcrumb({
		level: SEVERITY_LEVELS.INFO,
		category: BREADCRUMB_CATEGORY.NAVIGATION,
		message,
		context: {
			timestamp: Date.now(),
		},
	});
}
