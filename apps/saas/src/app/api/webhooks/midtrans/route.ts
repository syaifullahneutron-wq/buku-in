import { NextRequest, NextResponse } from "next/server";
import { midtransPaymentService } from "@repo/api/billing";
import { errorLogging } from "@repo/monitoring";

export async function POST(request: NextRequest) {
	try {
		const json = await request.json();
		await midtransPaymentService.handleWebhook(json, request.headers);
		return NextResponse.json({ received: true }, { status: 200 });
	} catch (error) {
		errorLogging({
			component: "api/webhooks/midtrans",
			error,
		});

		const status =
			error instanceof Error && error.message === "Unauthorized"
				? 401
				: 500;

		return NextResponse.json(
			{ error: status === 401 ? "Unauthorized" : "Webhook handler failed" },
			{ status },
		);
	}
}
