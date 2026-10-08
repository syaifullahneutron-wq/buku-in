import { db } from "@repo/database";
import type { CreateFeedbackData } from "@repo/validations/feedback";
import type { SafeSession } from "@repo/validations/user";
import { fail } from "../../lib/http";

type CreateFeedbackInput = {
	data: CreateFeedbackData;
	session: SafeSession | null;
	ipAddress?: string | null;
};

export async function createFeedback({
	data,
	session,
	ipAddress,
}: CreateFeedbackInput) {
	const email = session?.user.email ?? (data.email || null);

	if (!session && !email) {
		fail(400, "Email is required when you are not signed in");
	}

	const feedback = await db.feedback.create({
		data: {
			message: data.message,
			type: data.type,
			email,
			userId: session?.user.id ?? null,
			ipAddress: ipAddress ?? null,
		},
		select: {
			id: true,
			type: true,
			createdAt: true,
		},
	});

	return {
		success: true as const,
		feedback: {
			id: feedback.id,
			type: feedback.type,
			createdAt: feedback.createdAt.toISOString(),
		},
	};
}
