import { z } from "zod";

export const feedbackTypeSchema = z.enum(["bug", "feature", "general"]);

export const createFeedbackSchema = z.object({
	message: z
		.string({ message: "Please enter your feedback" })
		.trim()
		.min(10, "Feedback must be at least 10 characters")
		.max(1000, "Feedback must be at most 1000 characters"),
	type: feedbackTypeSchema,
	email: z.union([z.email({ error: "Invalid email address" }), z.literal("")]).optional(),
});

export const createGuestFeedbackSchema = createFeedbackSchema.extend({
	email: z.email({ error: "Invalid email address" }),
});

export type FeedbackType = z.infer<typeof feedbackTypeSchema>;
export type CreateFeedbackData = z.infer<typeof createFeedbackSchema>;
export type CreateGuestFeedbackData = z.infer<typeof createGuestFeedbackSchema>;
