import { z } from "zod";

export const changeNameSchema = z.object({
	name: z
		.string({ message: "Please enter your name" })
		.min(1, "Name must be at least 1 character long")
		.max(30, "Name must be at most 30 characters long")
		.refine((name) => /^[A-Za-z\s]+$/.test(name), {
			message: "Name must contain only alphabetic characters",
		}),
});

export const deleteUserSchema = z.object({
	email: z.email({ error: "Invalid email address" }),
});

export type ChangeNameData = z.infer<typeof changeNameSchema>;
export type DeleteUserFormData = z.infer<typeof deleteUserSchema>;
