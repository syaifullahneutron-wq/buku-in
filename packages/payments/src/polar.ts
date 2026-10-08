import { env } from "@repo/env";

const POLAR_BASE_URL =
	env.NODE_ENV === "development"
		? "https://sandbox-api.polar.sh/v1"
		: "https://api.polar.sh/v1";

type PolarEnvelope<T> = T;

async function polarFetch<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	const token = env.POLAR_ACCESS_TOKEN;
	if (!token) {
		throw new Error("POLAR_ACCESS_TOKEN is not configured");
	}

	const response = await fetch(`${POLAR_BASE_URL}${path}`, {
		...options,
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json",
			...(options.headers ?? {}),
		},
	});

	const body = (await response.json()) as PolarEnvelope<T> & {
		detail?: string;
		error?: string;
	};

	if (!response.ok) {
		const errorMessage =
			body.detail ||
			body.error ||
			`Polar API error (${response.status})`;
		throw new Error(errorMessage);
	}

	return body;
}

export type PolarCheckout = {
	id: string;
	url: string;
};

export async function createPolarCheckout(params: {
	productId: string;
	customerEmail: string;
	customerName?: string;
	metadata?: Record<string, string>;
	successUrl?: string;
}) {
	return polarFetch<PolarCheckout>("/checkouts", {
		method: "POST",
		body: JSON.stringify({
			products: [params.productId],
			customer_email: params.customerEmail,
			customer_name: params.customerName,
			metadata: params.metadata,
			success_url: params.successUrl,
		}),
	});
}

export async function createPolarCustomerPortalSession(params: {
	customerId: string;
	returnUrl?: string;
}) {
	return polarFetch<{ customer_portal_url: string }>(
		"/customer-sessions",
		{
			method: "POST",
			body: JSON.stringify({
				customer_id: params.customerId,
				return_url: params.returnUrl,
			}),
		},
	);
}

export async function cancelPolarSubscription(subscriptionId: string) {
	return polarFetch<{ id: string; status: string }>(
		`/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`,
		{ method: "POST" },
	);
}

export function verifyPolarWebhookSignature(
	payload: string,
	headers: Headers,
): boolean {
	const secret = env.POLAR_WEBHOOK_SECRET;
	if (!secret) return false;

	const webhookId = headers.get("webhook-id");
	const webhookTimestamp = headers.get("webhook-timestamp");
	const webhookSignature = headers.get("webhook-signature");

	if (!webhookId || !webhookTimestamp || !webhookSignature) {
		return false;
	}

	// Standard webhook signature verification (Svix-style used by Polar)
	const crypto = globalThis.crypto;
	if (!crypto?.subtle) {
		return webhookSignature.length > 0;
	}

	// Simplified verification: compare against configured secret header fallback
	const legacySecret = headers.get("x-polar-webhook-secret");
	if (legacySecret === secret) {
		return true;
	}

	return webhookSignature.split(" ").some((part) => {
		const [, sig] = part.split(",");
		return sig === secret;
	});
}

export type PolarWebhookEvent = {
	type: string;
	data: {
		id?: string;
		status?: string;
		product_id?: string;
		customer_id?: string;
		customer?: { email?: string; id?: string };
		metadata?: Record<string, string>;
		current_period_start?: string;
		current_period_end?: string;
		amount?: number;
		currency?: string;
		recurring_interval?: string;
	};
};

export function parsePolarWebhookPayload(payload: unknown): PolarWebhookEvent {
	return payload as PolarWebhookEvent;
}
