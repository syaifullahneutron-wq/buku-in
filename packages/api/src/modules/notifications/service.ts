import { db } from "@repo/database";
import type {
	NotificationPreferenceData,
	NotificationQueryData,
} from "@repo/validations/notifications";

export async function listNotifications(
	userId: string,
	query: NotificationQueryData,
) {
	const [items, unreadCount] = await Promise.all([
		db.notification.findMany({
			where: { userId, ...(query.unreadOnly ? { isRead: false } : {}) },
			orderBy: { createdAt: "desc" },
			take: query.limit,
		}),
		db.notification.count({ where: { userId, isRead: false } }),
	]);
	return { items, unreadCount };
}

export async function markNotificationsRead(userId: string, ids?: string[]) {
	await db.notification.updateMany({
		where: { userId, isRead: false, ...(ids ? { id: { in: ids } } : {}) },
		data: { isRead: true },
	});
	return { success: true as const };
}

export async function getNotificationPreferences(userId: string) {
	return db.notificationPreference.upsert({
		where: { userId },
		create: { userId },
		update: {},
	});
}

export async function updateNotificationPreferences(
	userId: string,
	data: NotificationPreferenceData,
) {
	return db.notificationPreference.upsert({
		where: { userId },
		create: { userId, ...data },
		update: data,
	});
}
