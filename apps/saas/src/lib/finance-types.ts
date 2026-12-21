// Shapes returned by the finance/notifications/payroll API.
// Kept explicit (not Prisma model types) so the client stays decoupled.

export type BalanceAccountRow = {
	id: string;
	type: "CASH" | "TRANSFER";
	name: string;
	balance: number;
};

export type BalanceSummary = {
	cash: number;
	transfer: number;
	accounts: BalanceAccountRow[];
};

export type CategoryRow = {
	id: string;
	name: string;
	sortOrder: number;
	isActive: boolean;
};

export type CategoryGroups = {
	income: CategoryRow[];
	expense: CategoryRow[];
};

export type MovementRow = {
	id: string;
	accountId: string;
	type: string;
	description: string;
	amountIn: number;
	amountOut: number;
	balanceBefore: number;
	balanceAfter: number;
	referenceId: string | null;
	referenceType: string | null;
	createdAt: string;
	/** Source row's updatedAt — send back as expectedUpdatedAt when editing. */
	updatedAt: string;
	attachmentUrl: string | null;
	editable: boolean;
	account?: { id: string; name: string } | null;
};

export type TransactionUpdateInput = {
	date?: string;
	type?: "SHIFT_PAGI" | "SHIFT_MALAM" | "GENERAL";
	categoryId?: string | null;
	description?: string | null;
	amount?: number;
	method?: "CASH" | "TRANSFER";
	attachmentUrl?: string | null;
	reason: string;
	expectedUpdatedAt: string;
};

export type RentSettingRow = {
	id: string;
	amount: number;
	method: "CASH" | "TRANSFER";
	isActive: boolean;
	effectiveFrom: string;
};

export type NotificationRow = {
	id: string;
	title: string;
	message: string;
	type: string;
	isRead: boolean;
	createdAt: string;
};

export type NotificationList = {
	items: NotificationRow[];
	unreadCount: number;
};

export type NotificationPreferenceRow = {
	negativeBalance: boolean;
	shiftReminder: boolean;
	transactionCorrection: boolean;
	rentSuccess: boolean;
	rentFailed: boolean;
	emailEnabled: boolean;
};

export type BusinessProfileRow = {
	id: string;
	businessName: string;
	address: string | null;
	phone: string | null;
	logoUrl: string | null;
	utcOffsetMinutes: number;
	shiftReminderHour: number;
};

export type AdminRow = {	id: string;
	name: string;
	username: string | null;
	email: string | null;
	appRole: string;
	isBanned: boolean;
	createdAt: string;
	invitedAt?: string | null;
	inviteAcceptedAt?: string | null;
};

export type AuditLogRow = {
	id: string;
	action: string;
	entity: string;
	entityId: string | null;
	reason: string | null;
	createdAt: string;
	oldValues: Record<string, unknown> | null;
	newValues: Record<string, unknown> | null;
	user?: { name: string | null; email: string | null } | null;
};

export type BackupRow = {
	id: string;
	kind: "MANUAL" | "AUTO";
	size: number;
	createdAt: string;
};

export type EmployeeRow = {	id: string;
	fullName: string;
	phone: string | null;
	address: string | null;
	position: string | null;
	startDate: string | null;
	shift: "PAGI" | "MALAM" | null;
	baseSalary: number;
	photoUrl: string | null;
	status: "ACTIVE" | "INACTIVE";
};

export type PayrollRuleRow = {
	bonusOnTime: number;
	bonusOnTimeMinDays: number;
	deductLate: number;
	deductAbsent: number;
	deductLeave: number;
	deductSick: number;
	deductHoliday: number;
	targetPagi: number;
	targetMalam: number;
	bonusDailyTarget: number;
};

export type LoginSessionRow = {
	id: string;
	userId: string;
	createdAt: string;
	updatedAt: string;
	expiresAt: string;
	ipAddress: string | null;
	userAgent: string | null;
	user: {
		id: string;
		name: string;
		username: string | null;
		email: string;
		appRole: string;
	} | null;
};

export type LoginFailureRow = {
	id: string;
	email: string;
	ipAddress: string | null;
	userAgent: string | null;
	createdAt: string;
};

export type AttendanceRecordRow = {
	id: string;
	date: string;
	shift: string | null;
	statusKehadiran: string | null;
	jamMasuk: string | null;
	jamPulang: string | null;
	statusKetepatan: string | null;
	employee?: { id: string; fullName: string } | null;
};

export type AttendanceImportRow = {
	id: string;
	fileName: string;
	periodStart: string;
	periodEnd: string;
	uploadedAt: string;
	uploaderName: string | null;
	records: AttendanceRecordRow[];
};

export type PayrollItemRow = {
	id: string;
	employeeId: string;
	baseSalary: number;
	bonusOnTime: number;
	bonusTarget: number;
	bonusProject: number;
	projectNote?: string | null;
	bonusOvertime: number;
	deductLate: number;
	deductOther: number;
	grossSalary: number;
	netSalary: number;
	status: string;
	// PRD 3.C: no attendance row for this employee in the period.
	attendanceMissing?: boolean;
	employee?: { id: string; fullName: string } | null;
};

export type PayrollPeriodRow = {
	id: string;
	startDate: string;
	endDate: string;
	status: "DRAFT" | "PENDING_PAYMENT" | "PAID";
	totalGross: number;
	totalBonus: number;
	totalDeduct: number;
	totalNet: number;
	paidAt: string | null;
	paymentMethod: "CASH" | "TRANSFER" | null;
	targets?: {
		PAGI: { target: number; actual: number };
		MALAM: { target: number; actual: number };
	};
	items: PayrollItemRow[];
};

export type RentSyncResult = {
	processed: number;
	results: Array<{ userId: string; created: number }>;
};

export type OrderRow = {
	id: string;
	date: string;
	shift: "PAGI" | "MALAM";
	description: string;
	amount: number;
	status: "PENDING" | "PAID" | "CANCELLED";
	method: "CASH" | "TRANSFER" | null;
	paidAt: string | null;
	createdAt: string;
};

export type LossRow = {
	id: string;
	date: string;
	description: string;
	amount: number;
	source: "ORDER" | "MANUAL";
	orderId: string | null;
	createdAt: string;
};

export type ReportSummary = {
	from: string;
	to: string;
	totalIncome: number;
	totalExpense: number;
	net: number;
	shift: { pagi: number; malam: number };
	method: { cashIn: number; cashOut: number; transferIn: number; transferOut: number };
	rent: number;
	payroll: number;
	orders: {
		pendingCount: number;
		pendingAmount: number;
		cancelledCount: number;
		cancelledAmount: number;
	};
	loss: {
		total: number;
		auto: number;
		manual: number;
		rows: Array<{
			id: string;
			date: string;
			description: string;
			amount: number;
			source: "ORDER" | "MANUAL";
		}>;
	};
	categories: Array<{ name: string; amount: number }>;
	daily: Array<{ date: string; income: number; expense: number; net: number }>;
};
