import { env } from "@repo/env";

const MAYAR_BASE_URL =
	env.NODE_ENV === "development"
		? "https://api.mayar.club/hl/v2"
		: "https://api.mayar.id/hl/v2";

type MayarEnvelope<T> = {
	statusCode: number;
	message?: string;
	messages?: string;
	data: T;
};

export type MayarCustomerInfo = {
	name: string;
	email: string;
	mobile: string;
};

export type MayarMembershipCustomer = {
	id: string;
	memberId: string;
	userId?: string;
	customerId: string;
	membershipTierId: string;
	paymentLinkId: string;
	monthlyPaymentPeriod: number;
	status: string;
	nextPayment: string | null;
	expiredAt: string | null;
	createdAt: string;
	updatedAt: string;
};

export type MayarMembershipInvoice = {
	id: string;
	transactionId: string;
	customerId: string;
	membershipTierId: string;
	amount: number;
	status: string;
	expiredAt: string;
	createdAt: string;
	membershipBillUrl: string;
};

async function mayarFetch<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	const response = await fetch(`${MAYAR_BASE_URL}${path}`, {
		...options,
		headers: {
			Authorization: `Bearer ${env.MAYAR_API_KEY}`,
			"Content-Type": "application/json",
			...(options.headers ?? {}),
		},
	});

	const body = (await response.json()) as MayarEnvelope<T> & {
		message?: string;
		messages?: string;
	};

	if (!response.ok) {
		const errorMessage =
			body.message || body.messages || `Mayar API error (${response.status})`;
		throw new Error(errorMessage);
	}

	return body.data;
}

export async function registerMembershipMember(params: {
	productId: string;
	membershipTierId: string;
	customerInfo: MayarCustomerInfo;
	membershipMonthlyPeriod: number;
}) {
	const data = await mayarFetch<{
		membershipCustomer: MayarMembershipCustomer;
	}>("/memberships/members/create", {
		method: "POST",
		body: JSON.stringify(params),
	});

	return data.membershipCustomer;
}

export async function createMembershipInvoice(
	memberId: string,
	productId: string,
) {
	return mayarFetch<MayarMembershipInvoice>(
		`/memberships/members/${encodeURIComponent(memberId)}/invoice/create`,
		{
			method: "POST",
			body: JSON.stringify({ productId }),
		},
	);
}

export async function cancelMembershipMember(
	memberId: string,
	productId: string,
) {
	const data = await mayarFetch<{
		membershipCustomer: MayarMembershipCustomer;
	}>(`/memberships/members/${encodeURIComponent(memberId)}/cancel`, {
		method: "POST",
		body: JSON.stringify({ productId }),
	});

	return data.membershipCustomer;
}

/**
 * Requests Mayar to email a customer-portal magic link.
 * Response `url` is typically a confirmation message, not a redirect URL.
 */
export async function createCustomerPortalMagicLink(email: string) {
	return mayarFetch<{ url: string }>("/customers/portal-login", {
		method: "POST",
		body: JSON.stringify({ email }),
	});
}
