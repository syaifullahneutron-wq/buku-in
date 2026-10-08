import { PaymentProvider, features } from "@repo/shared/features";
import { assertPaymentProviderEnv } from "@repo/env/payments";
import type { CreateMayarCheckoutInput } from "@repo/validations/subscription";
import type { SafeSession } from "@repo/validations/user";
import { dokuPaymentService } from "./adapters/doku/doku.service";
import { mayarPaymentService } from "./adapters/mayar/mayar.service";
import { midtransPaymentService } from "./adapters/midtrans/midtrans.service";
import { polarPaymentService } from "./adapters/polar/polar.service";
import type { IPaymentService } from "./adapters/types";
import { getSubscriptionDetails } from "./service";

function getPaymentProvider(): IPaymentService {
	assertPaymentProviderEnv(features.paymentsProvider);

	switch (features.paymentsProvider) {
		case PaymentProvider.Mayar:
			return mayarPaymentService;
		case PaymentProvider.Polar:
			return polarPaymentService;
		case PaymentProvider.Midtrans:
			return midtransPaymentService;
		case PaymentProvider.Doku:
			return dokuPaymentService;
		default:
			return mayarPaymentService;
	}
}

export const paymentsService = {
	async createCheckout(
		input: CreateMayarCheckoutInput,
		session: SafeSession,
		options?: { skipUserUpdate?: boolean },
	) {
		return getPaymentProvider().createCheckout({
			...input,
			session,
			skipUserUpdate: options?.skipUserUpdate,
		});
	},

	async openPortal(args: { email: string; userId: string }) {
		return getPaymentProvider().openCustomerPortal(args);
	},

	async cancel(args: { userId: string }) {
		return getPaymentProvider().cancelSubscription(args);
	},

	getSubscriptionDetails,
};

export {
	mayarPaymentService,
	polarPaymentService,
	midtransPaymentService,
	dokuPaymentService,
};

export { getPaymentProvider };
