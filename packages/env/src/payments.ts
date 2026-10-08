import { env } from "./index";

export type PaymentProviderId = "mayar" | "polar" | "midtrans" | "doku";

export { isDokuProduction, isMidtransProduction } from "./index";

export function assertPaymentProviderEnv(provider: PaymentProviderId) {
	switch (provider) {
		case "mayar":
			if (!env.MAYAR_API_KEY || !env.MAYAR_WEBHOOK_SECRET) {
				throw new Error(
					"Mayar is the active payment provider but MAYAR_API_KEY and MAYAR_WEBHOOK_SECRET are not configured.",
				);
			}
			return;
		case "polar":
			if (!env.POLAR_ACCESS_TOKEN || !env.POLAR_WEBHOOK_SECRET) {
				throw new Error(
					"Polar is the active payment provider but POLAR_ACCESS_TOKEN and POLAR_WEBHOOK_SECRET are not configured.",
				);
			}
			return;
		case "midtrans":
			if (!env.MIDTRANS_SERVER_KEY || !env.MIDTRANS_WEBHOOK_SECRET) {
				throw new Error(
					"Midtrans is the active payment provider but MIDTRANS_SERVER_KEY and MIDTRANS_WEBHOOK_SECRET are not configured.",
				);
			}
			return;
		case "doku":
			if (
				!env.DOKU_CLIENT_ID ||
				!env.DOKU_SECRET_KEY ||
				!env.DOKU_WEBHOOK_SECRET
			) {
				throw new Error(
					"DOKU is the active payment provider but DOKU_CLIENT_ID, DOKU_SECRET_KEY, and DOKU_WEBHOOK_SECRET are not configured.",
				);
			}
			return;
		default:
			throw new Error(`Unsupported payment provider: ${provider}`);
	}
}
