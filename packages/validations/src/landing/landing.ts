import { z } from "zod";

export const addToWaitlistSchema = z.object({
	email: z
		.email({ message: "Please enter your email" })
		.min(1, "Email is required"),
});

export type AddToWaitlistData = z.infer<typeof addToWaitlistSchema>;
