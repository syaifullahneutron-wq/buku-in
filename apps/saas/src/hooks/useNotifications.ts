"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, handle } from "@/lib/api";
import type {
	NotificationList,
	NotificationPreferenceRow,
} from "@/lib/finance-types";
import type { NotificationPreferenceData } from "@repo/validations/notifications";

export const notificationsQueryKey = ["notifications"] as const;
export const notificationPrefsQueryKey = ["notifications", "prefs"] as const;

export function useNotifications() {
	return useQuery({
		queryKey: notificationsQueryKey,
		queryFn: () => handle<NotificationList>(api.notifications.$get({ query: {} })),
		refetchInterval: 60_000,
	});
}

export function useMarkNotificationsRead() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (ids?: string[]) =>
			handle(api.notifications.read.$post({ json: { ids } })),
		onSuccess: () => qc.invalidateQueries({ queryKey: notificationsQueryKey }),
	});
}

export function useNotificationPreferences() {
	return useQuery({
		queryKey: notificationPrefsQueryKey,
		queryFn: () =>
			handle<NotificationPreferenceRow>(api.notifications.preferences.$get()),
	});
}

export function useUpdateNotificationPreferences() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (data: NotificationPreferenceData) =>
			handle(api.notifications.preferences.$put({ json: data })),
		onSuccess: () =>
			qc.invalidateQueries({ queryKey: notificationPrefsQueryKey }),
	});
}
