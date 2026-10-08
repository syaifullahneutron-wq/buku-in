import type { CreateMayarCheckoutInput } from "@repo/validations/subscription";
import type { SafeSession } from "@repo/validations/user";

export type CreateCheckoutArgs = CreateMayarCheckoutInput & {
	session: SafeSession;
	skipUserUpdate?: boolean;
};

export interface IPaymentService {
	createCheckout(args: CreateCheckoutArgs): Promise<{
		success: true;
		checkoutUrl: string;
	}>;
	openCustomerPortal(args: {
		email: string;
		userId: string;
	}): Promise<{ success: true; message: string }>;
	cancelSubscription(args: { userId: string }): Promise<{ success: true }>;
	handleWebhook(payload: unknown, headers: Headers): Promise<void>;
}
