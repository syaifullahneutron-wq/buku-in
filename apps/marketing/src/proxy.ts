import { marketingRouting } from "@repo/i18n/routing";
import createMiddleware from "next-intl/middleware";

export default createMiddleware(marketingRouting);

export const config = {
	matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
};
