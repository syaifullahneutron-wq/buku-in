"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type {
	BalanceSummary,
	CategoryGroups,
	LossRow,
	MovementRow,
	OrderRow,
	ReportSummary,
	RentSettingRow,
	RentSyncResult,
	TransactionUpdateInput,
} from "@/lib/finance-types";
import type {
	AdjustmentInputData,
	CategoryInputData,
	CategoryUpdateData,
	ExpenseInputData,
	IncomeInputData,
	LossInputData,
	LossUpdateData,
	RentSettingInputData,
	ShiftRecapInputData,
} from "@repo/validations/finance";

export const balancesQueryKey = ["finance", "balances"] as const;
export const movementsQueryKey = ["finance", "movements"] as const;
export const categoriesQueryKey = ["finance", "categories"] as const;
export const rentQueryKey = ["finance", "rent"] as const;
export const reportQueryKey = ["finance", "report"] as const;
export const ordersQueryKey = ["finance", "orders"] as const;
export const lossesQueryKey = ["finance", "losses"] as const;

export function useBalances() {
	return useQuery({
		queryKey: balancesQueryKey,
		queryFn: () => handle<BalanceSummary>(api.finance.balances.$get()),
	});
}

export function useMovements(
	accountType?: "CASH" | "TRANSFER",
	offset = 0,
	limit = 50,
	filter: { from?: string; to?: string; categoryId?: string } = {},
) {
	return useQuery({
		queryKey: [
			...movementsQueryKey,
			accountType ?? "all",
			offset,
			limit,
			filter.from ?? "",
			filter.to ?? "",
			filter.categoryId ?? "",
		],
		queryFn: () =>
			handle<MovementRow[]>(
				api.finance.movements.$get({
					query: {
						...(accountType ? { accountType } : {}),
						limit: String(limit),
						offset: String(offset),
						...(filter.from ? { from: filter.from } : {}),
						...(filter.to ? { to: filter.to } : {}),
						...(filter.categoryId ? { categoryId: filter.categoryId } : {}),
					},
				}),
			),
	});
}

export function useCategories() {
	return useQuery({
		queryKey: categoriesQueryKey,
		queryFn: () => handle<CategoryGroups>(api.finance.categories.$get()),
	});
}

export function useReport(from: string, to: string) {
	return useQuery({
		queryKey: [...reportQueryKey, from, to],
		queryFn: () =>
			handle<ReportSummary>(
				api.finance.report.$get({ query: { from, to } }),
			),
		enabled: Boolean(from && to && from <= to),
	});
}

export async function downloadReportExcel(from: string, to: string) {
	const res = await api.finance.report.export.$get({ query: { from, to } });
	if (!res.ok) {
		throw new Error("Gagal mengunduh laporan");
	}
	const blob = await res.blob();
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `laporan-${from}-${to}.xlsx`;
	a.click();
	URL.revokeObjectURL(url);
}

export function useCreateCategory() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: CategoryInputData) =>
			handle(api.finance.categories.$post({ json: data })),
		onSuccess: () => qc.invalidateQueries({ queryKey: categoriesQueryKey }),
	});
}

export function useUpdateCategory() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; data: CategoryUpdateData }) =>
			handle(
				api.finance.categories[":id"].$patch({
					param: { id: input.id },
					json: input.data as never,
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: categoriesQueryKey }),
	});
}

export function useCreateIncome() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: IncomeInputData) =>
			handle(api.finance.income.$post({ json: data as never })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
		},
	});
}

export function useCreateExpense() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: ExpenseInputData) =>
			handle<{ negative: boolean }>(
				api.finance.expense.$post({ json: data as never }),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
		},
	});
}

export function useCreateShiftRecap() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: ShiftRecapInputData) =>
			handle<{ recapCreated: boolean; ordersCreated: number }>(
				api.finance["shift-recap"].$post({ json: data as never }),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
			qc.invalidateQueries({ queryKey: ordersQueryKey });
		},
	});
}

export function useOrders(status: "PENDING" | "PAID" | "CANCELLED" = "PENDING") {
	return useQuery({
		queryKey: [...ordersQueryKey, status],
		queryFn: () =>
			handle<OrderRow[]>(api.orders.$get({ query: { status } })),
	});
}

export function usePayOrder() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; method: "CASH" | "TRANSFER" }) =>
			handle(
				api.orders[":id"].pay.$post({
					param: { id: input.id },
					json: { method: input.method },
				}),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ordersQueryKey });
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
			qc.invalidateQueries({ queryKey: reportQueryKey });
		},
	});
}

export function useCancelOrder() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(api.orders[":id"].cancel.$post({ param: { id } })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ordersQueryKey });
			qc.invalidateQueries({ queryKey: lossesQueryKey });
			qc.invalidateQueries({ queryKey: reportQueryKey });
		},
	});
}

export function useLosses() {
	return useQuery({
		queryKey: lossesQueryKey,
		queryFn: () => handle<LossRow[]>(api.losses.$get()),
	});
}

export function useCreateLoss() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: LossInputData) =>
			handle(api.losses.$post({ json: data })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: lossesQueryKey });
			qc.invalidateQueries({ queryKey: reportQueryKey });
		},
	});
}

export function useUpdateLoss() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; data: LossUpdateData }) =>
			handle(
				api.losses[":id"].$patch({
					param: { id: input.id },
					json: input.data,
				}),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: lossesQueryKey });
			qc.invalidateQueries({ queryKey: reportQueryKey });
		},
	});
}

export function useDeleteLoss() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(api.losses[":id"].$delete({ param: { id } })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: lossesQueryKey });
			qc.invalidateQueries({ queryKey: reportQueryKey });
		},
	});
}

export function useCreateAdjustment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: AdjustmentInputData) =>
			handle(api.finance.adjustment.$post({ json: data })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
		},
	});
}

export function useRentSetting() {
	return useQuery({
		queryKey: rentQueryKey,
		queryFn: () => handle<RentSettingRow | null>(api.finance.rent.$get()),
	});
}

export function useUpdateRentSetting() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: RentSettingInputData) =>
			handle(api.finance.rent.$put({ json: data })),
		onSuccess: () => qc.invalidateQueries({ queryKey: rentQueryKey }),
	});
}

export function useSyncRent() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: () =>
			handle<RentSyncResult>(api.finance.rent.sync.$post({ json: {} })),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
		},
	});
}

export function useUpdateTransaction() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; data: TransactionUpdateInput }) =>
			handle<{ balanceAfter: number; negative: boolean }>(
				api.finance.transactions[":id"].$patch({
					param: { id: input.id },
					json: input.data as never,
				}),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
			qc.invalidateQueries({ queryKey: ["business-settings", "audit-logs"] });
		},
	});
}

export function useDeleteTransaction() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: {
			id: string;
			reason: string;
			expectedUpdatedAt: string;
		}) =>
			handle(
				api.finance.transactions[":id"].$delete({
					param: { id: input.id },
					json: {
						reason: input.reason,
						expectedUpdatedAt: input.expectedUpdatedAt,
					},
				}),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: balancesQueryKey });
			qc.invalidateQueries({ queryKey: movementsQueryKey });
			qc.invalidateQueries({ queryKey: ["business-settings", "audit-logs"] });
		},
	});
}
