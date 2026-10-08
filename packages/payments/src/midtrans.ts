import { createHash } from "node:crypto";
import { env, isMidtransProduction } from "@repo/env";

const MIDTRANS_BASE_URL = isMidtransProduction()
	? "https://api.midtrans.com"
	: "https://api.sandbox.midtrans.com";

async function midtransFetch<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	const serverKey = env.MIDTRANS_SERVER_KEY;
	if (!serverKey) {
		throw new Error("MIDTRANS_SERVER_KEY is not configured");
	}

	const auth = Buffer.from(`${serverKey}:`).toString("base64");
	const response = await fetch(`${MIDTRANS_BASE_URL}${path}`, {
		...options,
		headers: {
			Authorization: `Basic ${auth}`,
			"Content-Type": "application/json",
			Accept: "application/json",
			...(options.headers ?? {}),
		},
	});

	const body = (await response.json()) as T & {
		status_message?: string;
		error_messages?: string[];
	};

	if (!response.ok) {
		const errorMessage =
			body.status_message ||
			body.error_messages?.join(", ") ||
			`Midtrans API error (${response.status})`;
		throw new Error(errorMessage);
	}

	return body;
}

export async function createMidtransSubscription(params: {
	planId: string;
	customerEmail: string;
	customerName: string;
	customerPhone?: string;
	orderId: string;
}) {
	return midtransFetch<{
		id: string;
		redirect_url?: string;
		status: string;
	}>(`/v1/subscriptions`, {
		method: "POST",
		body: JSON.stringify({
			name: params.customerName,
			amount: undefined,
			currency: "IDR",
			payment_type: "credit_card",
			token: params.planId,
			schedule: {
				interval: 1,
				interval_unit: "month",
			},
			customer_details: {
				email: params.customerEmail,
				first_name: params.customerName,
				phone: params.customerPhone,
			},
			metadata: {
				order_id: params.orderId,
			},
		}),
	});
}

export async function disableMidtransSubscription(subscriptionId: string) {
	return midtransFetch<{ status: string }>(
		`/v1/subscriptions/${encodeURIComponent(subscriptionId)}/disable`,
		{ method: "POST" },
	);
}

export function verifyMidtransWebhookSignature(
	payload: string,
	signatureKey: string | null,
): boolean {
	const serverKey = env.MIDTRANS_SERVER_KEY;
	const webhookSecret = env.MIDTRANS_WEBHOOK_SECRET;

	if (webhookSecret && signatureKey === webhookSecret) {
		return true;
	}

	if (!serverKey || !signatureKey) {
		return false;
	}

	try {
		const parsed = JSON.parse(payload) as {
			order_id?: string;
			status_code?: string;
			gross_amount?: string;
		};

		if (
			parsed.order_id &&
			parsed.status_code &&
			parsed.gross_amount
		) {
			const hash = createHash("sha512")
				.update(
					`${parsed.order_id}${parsed.status_code}${parsed.gross_amount}${serverKey}`,
				)
				.digest("hex");
			return hash === signatureKey;
		}
	} catch {
		return false;
	}

	return false;
}

export type MidtransWebhookPayload = {
	subscription_id?: string;
	order_id?: string;
	transaction_status?: string;
	status_code?: string;
	gross_amount?: string;
	signature_key?: string;
	customer_email?: string;
	plan_id?: string;
};

export function parseMidtransWebhookPayload(
	payload: unknown,
): MidtransWebhookPayload {
	return payload as MidtransWebhookPayload;
}
