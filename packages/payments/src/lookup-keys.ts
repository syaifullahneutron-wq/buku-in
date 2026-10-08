export type PlanLookupKeys = {
	mayar: {
		productId: string;
		tierIds: { monthly: string; yearly: string };
	};
	polar: {
		productIds: { monthly: string; yearly: string };
	};
	midtrans: {
		planIds: { monthly: string; yearly: string };
	};
	doku: {
		flexibillPlanIds: { monthly: string; yearly: string };
	};
};
