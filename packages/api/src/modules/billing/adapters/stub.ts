import { HTTPException } from "hono/http-exception";
import type { IPaymentService } from "./types";

function notImplemented(provider: string): never {
	throw new HTTPException(501, {
		message: `${provider} payment provider is not implemented yet`,
	});
}

export function createStubPaymentService(provider: string): IPaymentService {
	return {
		createCheckout: async () => notImplemented(provider),
		openCustomerPortal: async () => notImplemented(provider),
		cancelSubscription: async () => notImplemented(provider),
		handleWebhook: async () => notImplemented(provider),
	};
}
