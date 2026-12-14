import { createAuthClient } from "better-auth/react";
import {
	organizationClient,
	magicLinkClient,
	emailOTPClient,
	usernameClient,
	inferAdditionalFields,
} from "better-auth/client/plugins";
import { clientEnv } from "@repo/env/client";

export const authClient = createAuthClient({
	// The browser must post to the origin it was served from: a phone opening
	// http://192.168.x.x:3000 cannot reach the http://localhost value from .env.
	// SSR keeps the configured absolute URL.
	baseURL: typeof window === "undefined" ? clientEnv.NEXT_PUBLIC_APP_URL : window.location.origin,
	plugins: [
		organizationClient(),
		magicLinkClient(),
		emailOTPClient(),
		usernameClient(),
		inferAdditionalFields({
			user: {
				role: { type: "string" },
				isBanned: { type: "boolean" },
				mobile: { type: "string", required: false },
				appRole: { type: "string" },
			},
		}),
	],
});
