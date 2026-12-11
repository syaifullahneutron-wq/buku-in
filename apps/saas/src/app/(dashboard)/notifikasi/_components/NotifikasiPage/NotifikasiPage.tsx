"use client";

import { Button } from "@repo/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Switch } from "@repo/ui/switch";
import { toast } from "sonner";
import {
	useMarkNotificationsRead,
	useNotificationPreferences,
	useNotifications,
	useUpdateNotificationPreferences,
} from "@/hooks/useNotifications";
import { formatDate } from "@/lib/format";
import type { NotificationPreferenceData } from "@repo/validations/notifications";

const PREF_LABELS: Array<{
	key: keyof NotificationPreferenceData;
	label: string;
}> = [
	{ key: "negativeBalance", label: "Saldo negatif" },
	{ key: "shiftReminder", label: "Pengingat rekap shift" },
	{ key: "transactionCorrection", label: "Koreksi transaksi" },
	{ key: "rentSuccess", label: "Sewa berhasil dicatat" },
	{ key: "rentFailed", label: "Sewa gagal dicatat" },
	{ key: "emailEnabled", label: "Kirim juga ke email" },
];

export function NotifikasiPage() {
	const { data, isLoading } = useNotifications();
	const { data: prefs } = useNotificationPreferences();
	const markRead = useMarkNotificationsRead();
	const updatePrefs = useUpdateNotificationPreferences();

	const items = data?.items ?? [];
	const unread = data?.unreadCount ?? 0;

	async function onToggle(key: keyof NotificationPreferenceData, value: boolean) {
		if (!prefs) return;
		try {
			await updatePrefs.mutateAsync({ ...prefs, [key]: value });
			toast.success("Preferensi disimpan");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight">Notifikasi</h1>
					<p className="text-sm text-muted-foreground">
						{unread > 0 ? `${unread} belum dibaca` : "Semua sudah dibaca"}
					</p>
				</div>
				{unread > 0 && (
					<Button
						size="sm"
						variant="outline"
						onClick={() => markRead.mutate(undefined)}
						disabled={markRead.isPending}
					>
						Tandai semua dibaca
					</Button>
				)}
			</div>

			<div className="grid gap-4 lg:grid-cols-3">
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle>Kotak Masuk</CardTitle>
					</CardHeader>
					<CardContent>
						{isLoading ? (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Memuat...
							</p>
						) : items.length > 0 ? (
							<ul className="divide-y">
								{items.map((n) => (
									<li key={n.id} className="flex items-start gap-3 py-3">
										<div className="min-w-0 flex-1">
											<div className="flex items-center gap-2">
												<p className="truncate font-medium">{n.title}</p>
												{!n.isRead && (
													<Badge variant="default" className="shrink-0">
														Baru
													</Badge>
												)}
											</div>
											<p className="text-sm text-muted-foreground">
												{n.message}
											</p>
											<p className="text-xs text-muted-foreground">
												{formatDate(n.createdAt)}
											</p>
										</div>
										{!n.isRead && (
											<Button
												size="sm"
												variant="ghost"
												onClick={() => markRead.mutate([n.id])}
											>
												Dibaca
											</Button>
										)}
									</li>
								))}
							</ul>
						) : (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Belum ada notifikasi.
							</p>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Preferensi</CardTitle>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{PREF_LABELS.map((pref) => (
							<div
								key={pref.key}
								className="flex items-center justify-between gap-3 text-sm"
							>
								<span>{pref.label}</span>
								<Switch
									checked={Boolean(prefs?.[pref.key])}
									disabled={!prefs || updatePrefs.isPending}
									onCheckedChange={(value) => onToggle(pref.key, value)}
								/>
							</div>
						))}
					</CardContent>
				</Card>
			</div>
		</section>
	);
}
