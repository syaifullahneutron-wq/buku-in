import { db } from "@repo/database";
import type { OnboardingData } from "@repo/validations/onboarding";
import type { SafeSession } from "@repo/validations/user";
import { paymentsService } from "../billing/payments.service";
import { fail } from "../../lib/http";

export async function finishOnboarding(
	session: SafeSession,
	data: OnboardingData,
) {
	if (session.user.hasOnboarded) {
		fail(400, "You have already completed onboarding.");
	}

	await db.user.update({
		where: { id: session.user.id },
		data: {
			name: data.name,
			mobile: data.mobile,
		},
	});

	try {
		const checkout = await paymentsService.createCheckout(
			{
				name: data.name,
				mobile: data.mobile,
				plan: data.plan,
				interval: data.interval,
			},
			session,
			{ skipUserUpdate: true },
		);

		return { success: true as const, checkoutUrl: checkout.checkoutUrl };
	} catch (error) {
		if (error instanceof Error) {
			const safeMessages = [
				"Authentication required",
				"You have already completed onboarding.",
				"Too many requests. Please try again later.",
				"Invalid subscription plan",
			];

			if (
				safeMessages.includes(error.message) ||
				error.message.includes("Email sudah terdaftar")
			) {
				throw error;
			}
		}
		fail(500, "Failed to complete onboarding");
	}
}
