"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type { AdminRow, AuditLogRow, BusinessProfileRow } from "@/lib/finance-types";
import type {
	AdminCreateData,
	BusinessProfileInputData,
} from "@repo/validations/business-settings";

export const businessProfileQueryKey = ["business-settings", "profile"] as const;
export const adminsQueryKey = ["business-settings", "admins"] as const;
export const auditLogsQueryKey = ["business-settings", "audit-logs"] as const;

export function useBusinessProfile() {
	return useQuery({
		queryKey: businessProfileQueryKey,
		queryFn: () =>
			handle<BusinessProfileRow | null>(api["business-settings"].profile.$get()),
	});
}

export function useUpdateBusinessProfile() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: BusinessProfileInputData) =>
			handle(api["business-settings"].profile.$put({ json: data as never })),
		onSuccess: () =>
			qc.invalidateQueries({ queryKey: businessProfileQueryKey }),
	});
}

export function useAdmins() {
	return useQuery({
		queryKey: adminsQueryKey,
		queryFn: () => handle<AdminRow[]>(api["business-settings"].admins.$get()),
	});
}

export function useCreateAdmin() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: AdminCreateData) =>
			handle(api["business-settings"].admins.$post({ json: data as never })),
		onSuccess: () => qc.invalidateQueries({ queryKey: adminsQueryKey }),
	});
}

export function useSetAdminActive() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (input: { id: string; isActive: boolean }) =>
			handle(
				api["business-settings"].admins[":id"].$patch({
					param: { id: input.id },
					json: { isActive: input.isActive },
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: adminsQueryKey }),
	});
}

export function useAuditLogs() {
	return useQuery({
		queryKey: auditLogsQueryKey,
		queryFn: () =>
			handle<AuditLogRow[]>(
				api["business-settings"]["audit-logs"].$get({ query: {} }),
			),
	});
}

export async function downloadDataExport() {
	const data = await handle<Record<string, unknown>>(
		api["business-settings"].export.$get(),
	);
	const blob = new Blob([JSON.stringify(data, null, 2)], {
		type: "application/json",
	});
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `buku-in-backup-${new Date().toISOString().slice(0, 10)}.json`;
	a.click();
	URL.revokeObjectURL(url);
}
