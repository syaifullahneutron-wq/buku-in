import { NextRequest, NextResponse } from "next/server";
import { mayarPaymentService } from "@repo/api/billing";
import { errorLogging } from "@repo/monitoring";

export async function POST(request: NextRequest) {
	try {
		const json = await request.json();
		await mayarPaymentService.handleWebhook(json, request.headers);
		return NextResponse.json({ received: true }, { status: 200 });
	} catch (error) {
		errorLogging({
			component: "api/webhooks/mayar",
			error,
		});

		const status =
			error instanceof Error && error.message === "Unauthorized"
				? 401
				: error instanceof Error &&
						error.message === "Invalid webhook payload"
					? 400
					: 500;

		return NextResponse.json(
			{
				error:
					status === 401
						? "Unauthorized"
						: status === 400
							? "Invalid webhook payload"
							: "Webhook handler failed",
			},
			{ status },
		);
	}
}
