"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type {
	AttendanceImportRow,
	EmployeeRow,
	PayrollPeriodRow,
	PayrollRuleRow,
} from "@/lib/finance-types";
import type {
	AttendanceImportInputData,
	AttendanceRecordInputData,
	EmployeeInputData,
	PayrollItemUpdateData,
	PayrollPeriodInputData,
	PayrollRuleInputData,
} from "@repo/validations/payroll";

export const employeesQueryKey = ["payroll", "employees"] as const;
export const attendanceQueryKey = ["payroll", "attendance"] as const;
export const payrollPeriodsQueryKey = ["payroll", "periods"] as const;
export const payrollRuleQueryKey = ["payroll", "rule"] as const;

export function usePayrollRule() {
	return useQuery({
		queryKey: payrollRuleQueryKey,
		queryFn: () => handle<PayrollRuleRow>(api.payroll.rules.$get()),
	});
}

export function useSavePayrollRule() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: PayrollRuleInputData) =>
			handle(api.payroll.rules.$put({ json: data })),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollRuleQueryKey }),
	});
}

export function useEmployees() {
	return useQuery({
		queryKey: employeesQueryKey,
		queryFn: () => handle<EmployeeRow[]>(api.payroll.employees.$get()),
	});
}

export function useCreateEmployee() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: EmployeeInputData) =>
			handle(api.payroll.employees.$post({ json: data as never })),
		onSuccess: () => qc.invalidateQueries({ queryKey: employeesQueryKey }),
	});
}

export function useUpdateEmployee() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; data: Partial<EmployeeInputData> }) =>
			handle(
				api.payroll.employees[":id"].$patch({
					param: { id: input.id },
					json: input.data as never,
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: employeesQueryKey }),
	});
}

export function useDeleteEmployee() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(api.payroll.employees[":id"].$delete({ param: { id } })),
		onSuccess: () => qc.invalidateQueries({ queryKey: employeesQueryKey }),
	});
}

export function useAttendance() {
	return useQuery({
		queryKey: attendanceQueryKey,
		queryFn: () =>
			handle<AttendanceImportRow[]>(api.payroll.attendance.$get()),
	});
}

export function useCreateAttendanceImport() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: AttendanceImportInputData) =>
			handle<{ id: string }>(
				api.payroll.attendance.import.$post({ json: data as never }),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: attendanceQueryKey }),
	});
}

export function useAddAttendanceRecord() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: AttendanceRecordInputData) =>
			handle(api.payroll.attendance.records.$post({ json: data as never })),
		onSuccess: () => qc.invalidateQueries({ queryKey: attendanceQueryKey }),
	});
}

export function useImportAttendance() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async ({ file, force }: { file: File; force?: boolean }) => {
			const body = new FormData();
			body.append("file", file);
			if (force) body.append("force", "1");
			// Multipart, so the typed client can't build the request for us.
			const res = await fetch("/api/payroll/attendance/upload", {
				method: "POST",
				body,
				credentials: "include",
			});
			const json = (await res.json()) as {
				message?: string;
				total?: number;
				saved?: number;
				unmapped?: string[];
			};
			// PRD 3.D: replacing an existing period needs a confirmation first.
			if (res.status === 409) {
				const conflict = new Error(json.message) as Error & {
					requiresConfirm?: boolean;
				};
				conflict.requiresConfirm = true;
				throw conflict;
			}
			if (!res.ok) {
				throw new Error(json.message ?? "Gagal mengimpor absensi");
			}
			return {
				total: json.total ?? 0,
				saved: json.saved ?? 0,
				unmapped: json.unmapped ?? [],
			};
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: attendanceQueryKey }),
	});
}

export async function downloadAttendanceTemplate() {
	const res = await fetch("/api/payroll/attendance/template");
	if (!res.ok) throw new Error("Gagal mengunduh template");
	const blob = await res.blob();
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = "template-absensi.xlsx";
	a.click();
	URL.revokeObjectURL(url);
}

export function usePayrollPeriods() {
	return useQuery({
		queryKey: payrollPeriodsQueryKey,
		queryFn: () => handle<PayrollPeriodRow[]>(api.payroll.periods.$get()),
	});
}

export function useCreatePayrollPeriod() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: PayrollPeriodInputData) =>
			handle(api.payroll.periods.$post({ json: data })),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}

export function usePayrollPeriod(id?: string) {
	return useQuery({
		queryKey: [...payrollPeriodsQueryKey, id],
		queryFn: () =>
			handle<PayrollPeriodRow>(
				api.payroll.periods[":id"].$get({ param: { id: id! } }),
			),
		enabled: Boolean(id),
	});
}

export function useUpdatePayrollItem() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; data: PayrollItemUpdateData }) =>
			handle(
				api.payroll.items[":id"].$patch({
					param: { id: input.id },
					json: input.data,
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}

export function useSubmitPayrollPeriod() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(api.payroll.periods[":id"].submit.$post({ param: { id } })),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}

export function usePayPayrollPeriod() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; method: "CASH" | "TRANSFER" }) =>
			handle<{ negative: boolean }>(
				api.payroll.periods[":id"].pay.$post({
					param: { id: input.id },
					json: { method: input.method },
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}

export function useCancelPayrollPayment() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; reason: string }) =>
			handle(
				api.payroll.periods[":id"].cancel.$post({
					param: { id: input.id },
					json: { reason: input.reason },
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}

export function useRevertPayrollPeriod() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; reason: string }) =>
			handle(
				api.payroll.periods[":id"].revert.$post({
					param: { id: input.id },
					json: { reason: input.reason },
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: payrollPeriodsQueryKey }),
	});
}
