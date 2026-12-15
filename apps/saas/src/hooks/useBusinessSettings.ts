"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type {
	AdminRow,
	AuditLogRow,
	BackupRow,
	BusinessProfileRow,
	LoginFailureRow,
	LoginSessionRow,
} from "@/lib/finance-types";
import type {
	AdminCreateData,
	BusinessProfileInputData,
} from "@repo/validations/business-settings";

export const businessProfileQueryKey = ["business-settings", "profile"] as const;
export const adminsQueryKey = ["business-settings", "admins"] as const;
export const auditLogsQueryKey = ["business-settings", "audit-logs"] as const;
export const backupsQueryKey = ["business-settings", "backups"] as const;
export const loginSessionsQueryKey = [
	"business-settings",
	"login-sessions",
] as const;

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

export function useLoginSessions() {
	return useQuery({
		queryKey: loginSessionsQueryKey,
		queryFn: () =>
			handle<LoginSessionRow[]>(api["business-settings"].sessions.$get()),
	});
}

export function useLoginFailures() {
	return useQuery({
		queryKey: ["business-settings", "login-failures"] as const,
		queryFn: () =>
			handle<LoginFailureRow[]>(
				api["business-settings"]["login-failures"].$get(),
			),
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

export function useResendAdminInvite() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(
				api["business-settings"].admins[":id"].invite.$post({
					param: { id },
				}),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: adminsQueryKey }),
	});
}

export function useRemoveAdminAccess() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(
				api["business-settings"].admins[":id"].$delete({ param: { id } }),
			),
		onSuccess: () => qc.invalidateQueries({ queryKey: adminsQueryKey }),
	});
}

export function useAuditLogs(entity?: string) {
	return useQuery({
		queryKey: [...auditLogsQueryKey, entity ?? "all"],
		queryFn: () =>
			handle<AuditLogRow[]>(
				api["business-settings"]["audit-logs"].$get({
					query: entity ? { entity } : {},
				}),
			),
	});
}

export function useBackups() {
	return useQuery({
		queryKey: backupsQueryKey,
		queryFn: () =>
			handle<BackupRow[]>(api["business-settings"].backups.$get()),
	});
}

export function useCreateBackup() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: () =>
			handle<BackupRow>(api["business-settings"].backup.$post()),
		onSuccess: () => qc.invalidateQueries({ queryKey: backupsQueryKey }),
	});
}

export function useRestoreBackup() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id: string) =>
			handle(
				api["business-settings"].backups[":id"].restore.$post({
					param: { id },
				}),
			),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["finance"] });
			qc.invalidateQueries({ queryKey: backupsQueryKey });
			qc.invalidateQueries({ queryKey: auditLogsQueryKey });
			qc.invalidateQueries({ queryKey: businessProfileQueryKey });
			qc.invalidateQueries({ queryKey: ["payroll"] });
		},
	});
}

export function useRestoreUpload() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (file: File) => {
			const payload = JSON.parse(await file.text());
			return handle(
				api["business-settings"].restore.$post({ json: payload as never }),
			);
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["finance"] });
			qc.invalidateQueries({ queryKey: backupsQueryKey });
			qc.invalidateQueries({ queryKey: auditLogsQueryKey });
			qc.invalidateQueries({ queryKey: businessProfileQueryKey });
			qc.invalidateQueries({ queryKey: ["payroll"] });
		},
	});
}

export async function downloadBackupFile(id: string) {
	const data = await handle<Record<string, unknown>>(
		api["business-settings"].backups[":id"].file.$get({ param: { id } }),
	);
	const blob = new Blob([JSON.stringify(data, null, 2)], {
		type: "application/json",
	});
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `buku-in-backup-${id}.json`;
	a.click();
	URL.revokeObjectURL(url);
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
