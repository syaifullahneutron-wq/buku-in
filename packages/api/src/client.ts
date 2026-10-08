import { hc } from "hono/client";
import type { AppRouter } from "./index";

type ClientOptions = {
	headers?: HeadersInit;
	fetch?: typeof fetch;
};

export function createApiClient(baseUrl: string, options?: ClientOptions) {
	const headers = headersToRecord(options?.headers);

	return hc<AppRouter>(baseUrl, {
		fetch: options?.fetch,
		headers,
		init: {
			credentials: "include",
		},
	});
}

function headersToRecord(
	headers?: HeadersInit,
): Record<string, string> | undefined {
	if (!headers) {
		return undefined;
	}

	if (headers instanceof Headers) {
		return Object.fromEntries(headers.entries());
	}

	if (Array.isArray(headers)) {
		return Object.fromEntries(headers);
	}

	return headers;
}

export async function handle<T>(resPromise: Promise<Response>): Promise<T> {
	const res = await resPromise;
	const body = (await res.json()) as { message?: string } & T;

	if (!res.ok) {
		throw new Error(
			typeof body === "object" && body && "message" in body
				? (body.message ?? "Request failed")
				: "Request failed",
		);
	}

	return body as T;
}

export type { AppRouter };
