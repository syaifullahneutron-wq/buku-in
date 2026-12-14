import { db } from "@repo/database";
import { NotificationEmail, sendEmail } from "@repo/mail";
import type {
	NotificationPreferenceData,
	NotificationQueryData,
} from "@repo/validations/notifications";

export type NotificationPrefKey =
	| "negativeBalance"
	| "shiftReminder"
	| "transactionCorrection"
	| "rentSuccess"
	| "rentFailed";

/**
 * Creates an in-app notification unless the shop turned that category off.
 * No preference row yet means "default on" (see NotificationPreference schema).
 * Email is opt-in per account and never blocks the triggering action.
 */
export async function notify(
	userId: string,
	pref: NotificationPrefKey,
	title: string,
	message: string,
) {
	const preference = await db.notificationPreference.findUnique({
		where: { userId },
	});
	if (preference && !preference[pref]) return;
	await db.notification.create({
		data: { userId, title, message, type: pref },
	});
	if (!preference?.emailEnabled) return;
	try {
		const user = await db.user.findUnique({
			where: { id: userId },
			select: { email: true },
		});
		if (user?.email) {
			await sendEmail({
				email: [user.email],
				subject: title,
				react: NotificationEmail({ title, message }),
			});
		}
	} catch {
		// The in-app row is already saved; a failed email must not break finance.
	}
}

/** PRD 4.E: remind the shop when yesterday's shift recap is incomplete. */
export async function sendShiftRecapReminders(targetDate = new Date()) {
	const date = new Date(
		Date.UTC(
			targetDate.getUTCFullYear(),
			targetDate.getUTCMonth(),
			targetDate.getUTCDate(),
		),
	);
	const owners = await db.user.findMany({
		where: { appRole: "OWNER" },
		select: { id: true },
	});
	const profiles = await db.businessProfile.findMany({
		where: { userId: { in: owners.map((owner) => owner.id) } },
		select: {
			userId: true,
			shiftReminderHour: true,
			utcOffsetMinutes: true,
		},
	});
	const settings = new Map(
		profiles.map((profile) => [
			profile.userId,
			{ hour: profile.shiftReminderHour, offset: profile.utcOffsetMinutes },
		]),
	);

	// PRD 4.E: the Owner chooses a local hour; the cron runs hourly and each
	// shop is reminded when its own local clock reaches that hour.
	const currentHour = targetDate.getUTCHours();
	let sent = 0;
	for (const owner of owners) {
		const setting = settings.get(owner.id) ?? { hour: 17, offset: 0 };
		const localHour =
			(currentHour + Math.floor(setting.offset / 60) + 24) % 24;
		if (setting.hour !== localHour) continue;
		const recaps = await db.shiftRecap.findMany({
			where: { userId: owner.id, date },
			select: { shift: true },
		});
		const filled = new Set(recaps.map((recap) => recap.shift));
		const missing = (["PAGI", "MALAM"] as const)
			.filter((shift) => !filled.has(shift))
			.map((shift) => (shift === "PAGI" ? "Shift Pagi" : "Shift Malam"));

		if (missing.length === 0) continue;
		await notify(
			owner.id,
			"shiftReminder",
			"Rekap shift belum lengkap",
			`Rekap ${missing.join(" dan ")} untuk ${date.toISOString().slice(0, 10)} belum diisi.`,
		);
		sent += 1;
	}

	return { date: date.toISOString().slice(0, 10), sent };
}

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
