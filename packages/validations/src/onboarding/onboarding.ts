import { z } from "zod";

export const nameSchema = z.object({
	name: z
		.string({ message: "Please enter your name" })
		.min(1, "Name must be at least 1 character long")
		.max(30, "Name must be at most 30 characters long")
		.refine((name) => /^[A-Za-z\s]+$/.test(name), {
			message: "Name must contain only alphabetic characters",
		}),
});

export const mobileSchema = z.object({
	mobile: z
		.string({ message: "Please enter your mobile number" })
		.min(8, "Mobile number must be at least 8 characters")
		.max(20, "Mobile number must be at most 20 characters")
		.regex(/^[0-9+\-\s]+$/, "Enter a valid mobile number"),
});

export const planAndIntervalSchema = z.object({
	plan: z.enum(["STARTER"], {
		message: "Please select a plan",
	}),
	interval: z.enum(["monthly", "yearly"], {
		message: "Please select a billing interval",
	}),
});

export type Plan = Pick<PlanAndInterval, "plan">;
export type Interval = Pick<PlanAndInterval, "interval">;

export const onboardingSchema = nameSchema
	.merge(mobileSchema)
	.merge(planAndIntervalSchema);

export type Name = z.infer<typeof nameSchema>;
export type Mobile = z.infer<typeof mobileSchema>;
export type PlanAndInterval = z.infer<typeof planAndIntervalSchema>;
export type OnboardingData = z.infer<typeof onboardingSchema>;
