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
	baseURL: clientEnv.NEXT_PUBLIC_APP_URL,
	plugins: [
		organizationClient(),
		magicLinkClient(),
		emailOTPClient(),
		usernameClient(),
		inferAdditionalFields({
			user: {
				hasOnboarded: { type: "boolean" },
				role: { type: "string" },
				isBanned: { type: "boolean" },
				mobile: { type: "string", required: false },
				appRole: { type: "string" },
			},
		}),
	],
});
