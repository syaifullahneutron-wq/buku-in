import {
	isAppleOAuthConfigured,
	isGithubOAuthConfigured,
	isGoogleOAuthConfigured,
} from "@repo/env";
import { importPKCS8, SignJWT } from "jose";

export type SocialProviderId = "google" | "github" | "apple";

function normalizeApplePrivateKey(key: string): string {
	return key.includes("-----BEGIN") ? key : key.replace(/\\n/g, "\n");
}

export async function generateAppleClientSecret({
	clientId,
	teamId,
	keyId,
	privateKey,
}: {
	clientId: string;
	teamId: string;
	keyId: string;
	privateKey: string;
}): Promise<string> {
	const key = await importPKCS8(
		normalizeApplePrivateKey(privateKey),
		"ES256",
	);
	const now = Math.floor(Date.now() / 1000);

	return new SignJWT({})
		.setProtectedHeader({ alg: "ES256", kid: keyId })
		.setIssuer(teamId)
		.setSubject(clientId)
		.setAudience("https://appleid.apple.com")
		.setIssuedAt(now)
		.setExpirationTime(now + 180 * 24 * 60 * 60)
		.sign(key);
}

export function getEnabledSocialProviders(): SocialProviderId[] {
	const providers: SocialProviderId[] = [];
	if (isGoogleOAuthConfigured()) {
		providers.push("google");
	}
	if (isGithubOAuthConfigured()) {
		providers.push("github");
	}
	if (isAppleOAuthConfigured()) {
		providers.push("apple");
	}
	return providers;
}
