import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { env } from "@repo/env";
import { features } from "@repo/shared/features";
import { meRouter } from "./modules/me/router";
import { feedbackRouter } from "./modules/feedback/router";
import { financeRouter } from "./modules/finance/router";
import { notificationsRouter } from "./modules/notifications/router";
import { businessSettingsRouter } from "./modules/business-settings/router";
import { payrollRouter } from "./modules/payroll/router";
import { ordersRouter } from "./modules/orders/router";
import { lossesRouter } from "./modules/losses/router";
import { openApiRouter } from "./openapi";

const routes = new Hono()
	.route("/me", meRouter)
	.route("/feedback", feedbackRouter)
	.route("/finance", financeRouter)
	.route("/orders", ordersRouter)
	.route("/losses", lossesRouter)
	.route("/notifications", notificationsRouter)
	.route("/business-settings", businessSettingsRouter)
	.route("/payroll", payrollRouter);

const allowedOrigins = [
	env.NEXT_PUBLIC_APP_URL,
	env.NEXT_PUBLIC_SAAS_URL,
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
