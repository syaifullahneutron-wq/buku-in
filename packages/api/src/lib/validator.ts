import type { ValidationTargets } from "hono";
import { zValidator as zhValidator } from "@hono/zod-validator";
import type { ZodType } from "zod";
import { fail } from "./http";

export function zValidator<T extends ZodType, Target extends keyof ValidationTargets>(
	target: Target,
	schema: T,
) {
	return zhValidator(target, schema, (result) => {
		if (!result.success) {
			fail(400, result.error.issues[0]?.message ?? "Invalid input");
		}
	});
}
