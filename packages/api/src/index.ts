import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { env } from "@repo/env";
import { features } from "@repo/shared/features";
import { meRouter } from "./modules/me/router";
import { billingRouter } from "./modules/billing/router";
import { onboardingRouter } from "./modules/onboarding/router";
import { adminRouter } from "./modules/admin/router";
import { feedbackRouter } from "./modules/feedback/router";
import { aiRouter } from "./modules/ai/router";
import { storageRouter } from "./modules/storage/router";
import { financeRouter } from "./modules/finance/router";
import { notificationsRouter } from "./modules/notifications/router";
import { businessSettingsRouter } from "./modules/business-settings/router";
import { payrollRouter } from "./modules/payroll/router";
import { openApiRouter } from "./openapi";

const routes = new Hono()
	.route("/me", meRouter)
	.route("/billing", billingRouter)
	.route("/onboarding", onboardingRouter)
	.route("/admin", adminRouter)
	.route("/feedback", feedbackRouter)
	.route("/ai", aiRouter)
	.route("/storage", storageRouter)
	.route("/finance", financeRouter)
	.route("/notifications", notificationsRouter)
	.route("/business-settings", businessSettingsRouter)
	.route("/payroll", payrollRouter);

const allowedOrigins = [
	env.NEXT_PUBLIC_APP_URL,
	env.NEXT_PUBLIC_SAAS_URL,
	env.NEXT_PUBLIC_MARKETING_URL,
].filter(Boolean);

const appRouterBase = new Hono()
	.basePath("/api")
	.use(
		"*",
		cors({
			origin: (origin) => {
				if (!origin) {
					return origin;
				}
				return allowedOrigins.includes(origin) ? origin : null;
			},
			credentials: true,
			allowHeaders: ["Content-Type"],
			allowMethods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
		}),
	)
	.route("/", routes);

if (features.apiDocs) {
	appRouterBase.route("/", openApiRouter);
}

export const appRouter = appRouterBase.onError((err, c) => {
	if (err instanceof HTTPException) {
		return c.json({ message: err.message }, err.status);
	}

	const message =
		err instanceof Error ? err.message : "Internal Server Error";
	return c.json({ message }, 500);
});

export type AppRouter = typeof routes;
