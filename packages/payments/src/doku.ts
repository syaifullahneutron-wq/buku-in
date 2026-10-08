import { createHmac } from "node:crypto";
import { env, isDokuProduction } from "@repo/env";

const DOKU_BASE_URL = isDokuProduction()
	? "https://api.doku.com"
	: "https://api-sandbox.doku.com";

function getDokuHeaders(requestTarget: string, body: string) {
	const clientId = env.DOKU_CLIENT_ID;
	const secretKey = env.DOKU_SECRET_KEY;

	if (!clientId || !secretKey) {
		throw new Error("DOKU_CLIENT_ID and DOKU_SECRET_KEY must be configured");
	}

	const timestamp = new Date().toISOString();
	const digest = createHmac("sha256", secretKey)
		.update(body)
		.digest("base64");

	const rawSignature = `Client-Id:${clientId}\nRequest-Id:${timestamp}\nRequest-Timestamp:${timestamp}\nRequest-Target:${requestTarget}\nDigest:${digest}`;
	const signature = createHmac("sha256", secretKey)
		.update(rawSignature)
		.digest("base64");

	return {
		"Client-Id": clientId,
		"Request-Id": timestamp,
		"Request-Timestamp": timestamp,
		Signature: `HMACSHA256=${signature}`,
		"Content-Type": "application/json",
	};
}

async function dokuFetch<T>(
	path: string,
	options: RequestInit & { body?: string } = {},
): Promise<T> {
	const body = options.body ?? "";
	const headers = getDokuHeaders(path, body);

	const response = await fetch(`${DOKU_BASE_URL}${path}`, {
		...options,
		body: body || undefined,
		headers: {
			...headers,
			...(options.headers ?? {}),
		},
	});

	const parsed = (await response.json()) as T & {
		message?: string[];
		error?: string;
	};

	if (!response.ok) {
		const errorMessage =
			parsed.error ||
			parsed.message?.join(", ") ||
			`DOKU API error (${response.status})`;
		throw new Error(errorMessage);
	}

	return parsed;
}

export async function createDokuFlexiBillSubscription(params: {
	planId: string;
	customerEmail: string;
	customerName: string;
	customerPhone?: string;
	referenceNo: string;
}) {
	return dokuFetch<{
		response: {
			subscription_id: string;
			payment_url?: string;
			checkout_url?: string;
		};
	}>("/flexibill/v1/subscriptions", {
		method: "POST",
		body: JSON.stringify({
			plan_id: params.planId,
			customer: {
				name: params.customerName,
				email: params.customerEmail,
				phone: params.customerPhone,
			},
			reference_no: params.referenceNo,
		}),
	});
}

export async function cancelDokuFlexiBillSubscription(subscriptionId: string) {
	return dokuFetch<{ response: { status: string } }>(
		`/flexibill/v1/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
		{
			method: "POST",
			body: JSON.stringify({}),
		},
	);
}

export function verifyDokuWebhookSignature(
	payload: string,
	headers: Headers,
): boolean {
	const secret = env.DOKU_WEBHOOK_SECRET;
	if (!secret) return false;

	const signature = headers.get("signature") || headers.get("x-doku-signature");
	if (!signature) return false;

	const expected = createHmac("sha256", secret)
		.update(payload)
		.digest("hex");

	return signature === expected || signature === `HMACSHA256=${expected}`;
}

export type DokuWebhookPayload = {
	event?: string;
	subscription_id?: string;
	plan_id?: string;
	customer_email?: string;
	status?: string;
	amount?: number;
	reference_no?: string;
};

export function parseDokuWebhookPayload(payload: unknown): DokuWebhookPayload {
	return payload as DokuWebhookPayload;
}
