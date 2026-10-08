/**
 * Client-only PostHog helpers and init.
 * Do not import this from edge/server instrumentation.
 */
import { features } from "@repo/shared/features";
import posthog from "posthog-js";

export { posthog };

function isPostHogActive(): boolean {
	return (
		features.posthog &&
		Boolean(process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim())
	);
}

type IdentifyUserInput = {
	id: string;
	email?: string;
	name?: string;
};

function getProjectToken(): string | undefined {
	const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
	return token || undefined;
}

function getHost(): string {
	const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();
	return host || "https://us.i.posthog.com";
}

export function initPostHogClient(): void {
	if (!isPostHogActive()) {
		return;
	}
	const token = getProjectToken();
	if (!token || typeof window === "undefined") {
		return;
	}

	if (posthog.__loaded) {
		return;
	}

	posthog.init(token, {
		api_host: getHost(),
		defaults: "2026-01-30",
		capture_pageview: true,
		capture_pageleave: true,
		person_profiles: "identified_only",
	});
}

export function identifyUser({ id, email, name }: IdentifyUserInput): void {
	if (!isPostHogActive()) {
		return;
	}

	if (!getProjectToken() || typeof window === "undefined") {
		return;
	}

	posthog.identify(id, {
		...(email ? { email } : {}),
		...(name ? { name } : {}),
	});
}

export function resetUser(): void {
	if (!isPostHogActive()) {
		return;
	}

	if (!getProjectToken() || typeof window === "undefined") {
		return;
	}

	posthog.reset();
}

export function captureEvent(
	event: string,
	properties?: Record<string, unknown>,
): void {
	if (!isPostHogActive()) {
		return;
	}

	if (!getProjectToken() || typeof window === "undefined") {
		return;
	}

	posthog.capture(event, properties);
}
