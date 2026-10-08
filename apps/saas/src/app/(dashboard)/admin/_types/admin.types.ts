import { SubscriptionPlanName } from "@repo/payments/plans";
import { $Enums, Prisma } from "@repo/database/enums";

export type UsersAndDaysBetween = {
	allDaysBetween: Date[];
	users: UsersCreatedAt;
};

export type UsersCreatedAt = {
	createdAt: Date;
}[];

export type SubscriptionWithPlanName = {
	subscriptionPlan: SubscriptionPlanName | null;
	status: $Enums.SubscriptionStatus | null;
};

export type SubscriptionWithProductId = Prisma.SubscriptionGetPayload<{
	select: {
		status: true;
		productId: true;
		lookupKey: true;
		membershipTierId: true;
	};
}>;

export type SubscriptionChartData = {
	name: SubscriptionPlanName;
	active: number;
	trialing: number;
	canceled: number;
	expired: number;
	incomplete: number;
};

export type SubscriptionCounts = {
	totalTrials: number;
	totalActive: number;
	totalSubscriptions: number;
};

export type PaginationMeta = {
	totalPages: number;
	hasMore: boolean;
	currentPage: number;
	limit: number;
};

export type UserListItem = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	hasOnboarded: boolean;
	role: $Enums.Role;
	isBanned: boolean;
	createdAt: Date;
	updatedAt: Date;
};

export type PaginatedUsers = {
	users: UserListItem[];
	pagination: PaginationMeta;
};

export type UserSearchResult = {
	id: string;
	email: string;
	name: string;
};

export type UserProfile = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	image: string | null;
	hasOnboarded: boolean;
	role: $Enums.Role;
	isBanned: boolean;
	createdAt: Date;
	updatedAt: Date;
	subscription: {
		id: string;
		status: $Enums.SubscriptionStatus;
		productId: string;
		lookupKey: string | null;
		membershipTierId: string | null;
		currentPeriodStart: Date;
		currentPeriodEnd: Date;
		amount: number;
		currency: string;
	} | null;
	bans: {
		id: string;
		banReason: string;
		unbanReason: string | null;
		createdAt: Date;
		unbannedAt: Date | null;
		bannedBy: {
			id: string;
			name: string;
			email: string;
		} | null;
		unbannedBy: {
			id: string;
			name: string;
			email: string;
		} | null;
	}[];
	performedBans: {
		id: string;
		userId: string;
		banReason: string;
		createdAt: Date;
		user: {
			id: string;
			name: string;
			email: string;
		};
	}[];
	performedUnbans: {
		id: string;
		userId: string;
		unbanReason: string | null;
		unbannedAt: Date | null;
		user: {
			id: string;
			name: string;
			email: string;
		};
	}[];
};
