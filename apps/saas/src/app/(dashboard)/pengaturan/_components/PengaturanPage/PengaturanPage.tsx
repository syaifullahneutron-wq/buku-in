"use client";

import { useState } from "react";
import { Button } from "@repo/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@repo/ui/card";
import { Input } from "@repo/ui/input";
import { Label } from "@repo/ui/label";
import { NativeSelect, NativeSelectOption } from "@repo/ui/native-select";
import { Switch } from "@repo/ui/switch";
import { toast } from "sonner";
import {
	downloadDataExport,
	useAuditLogs,
	useBusinessProfile,
	useUpdateBusinessProfile,
} from "@/hooks/useBusinessSettings";
import {
	useRentSetting,
	useSyncRent,
	useUpdateRentSetting,
} from "@/hooks/useFinance";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import type { BusinessProfileRow, RentSettingRow } from "@/lib/finance-types";
import { formatDate, formatRupiah } from "@/lib/format";

export function PengaturanPage() {
	const { user } = useUser();
	// Session is client-only: keep the first render role-neutral so hydration
	// matches, then reveal Owner-only controls once mounted.
	const hydrated = useHydrated();
	const isOwner = hydrated && user?.user.appRole === "OWNER";

	const { data: profile } = useBusinessProfile();
	const { data: rent } = useRentSetting();

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
				<p className="text-sm text-muted-foreground">
					Profil usaha dan biaya sewa otomatis.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<ProfileCard
					key={profile?.id ?? "new-profile"}
					profile={profile ?? null}
					disabled={!isOwner}
					description="Identitas usaha yang tampil pada laporan."
				/>
				<RentCard
					key={rent?.id ?? "new-rent"}
					rent={rent ?? null}
					isOwner={isOwner}
				/>
			</div>

			{isOwner && <DataCard />}
		</section>
	);
}

function DataCard() {
	const { data: logs } = useAuditLogs();
	const [busy, setBusy] = useState(false);

	async function onExport() {
		setBusy(true);
		try {
			await downloadDataExport();
			toast.success("Backup diunduh");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal mengekspor");
		} finally {
			setBusy(false);
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Data &amp; Keamanan</CardTitle>
				<CardDescription>
					Unduh seluruh data toko dan pantau aktivitas terakhir.
				</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<Button
					type="button"
					variant="outline"
					className="w-fit"
					disabled={busy}
					onClick={onExport}
				>
					{busy ? "Menyiapkan..." : "Ekspor Data (JSON)"}
				</Button>
				<div>
					<p className="mb-2 text-sm font-medium">Audit Log Terakhir</p>
					{logs && logs.length > 0 ? (
						<ul className="divide-y text-sm">
							{logs.slice(0, 8).map((log) => (
								<li key={log.id} className="flex justify-between gap-2 py-1.5">
									<span>
										{log.action} · {log.entity}
									</span>
									<span className="text-muted-foreground">
										{formatDate(log.createdAt)}
									</span>
								</li>
							))}
						</ul>
					) : (
						<p className="text-sm text-muted-foreground">
							Belum ada aktivitas tercatat.
						</p>
					)}
				</div>
			</CardContent>
		</Card>
	);
}

function ProfileCard({
	profile,
	disabled,
	description,
}: {
	profile: BusinessProfileRow | null;
	disabled: boolean;
	description: string;
}) {
	const updateProfile = useUpdateBusinessProfile();
	const [businessName, setBusinessName] = useState(profile?.businessName ?? "");
	const [address, setAddress] = useState(profile?.address ?? "");
	const [phone, setPhone] = useState(profile?.phone ?? "");
	// PRD 4.G: the logo is stored as a data URL like expense attachments.
	const [logoUrl, setLogoUrl] = useState(profile?.logoUrl ?? "");
	// PRD 5.6: timezone is a fixed offset, Indonesia has three.
	const [utcOffsetMinutes, setUtcOffsetMinutes] = useState(
		profile?.utcOffsetMinutes ?? 420,
	);
	// PRD 4.E: local hour for the shift reminder.
	const [shiftReminderHour, setShiftReminderHour] = useState(
		String(profile?.shiftReminderHour ?? 17),
	);

	function pickLogo(file: File | undefined) {
		if (!file) return;
		if (!/^image\/(png|jpe?g)$/.test(file.type)) {
			toast.error("Logo harus berupa gambar PNG/JPG");
			return;
		}
		if (file.size > 2 * 1024 * 1024) {
			toast.error("Logo maksimal 2MB");
			return;
		}
		const reader = new FileReader();
		reader.onload = () => setLogoUrl(reader.result as string);
		reader.readAsDataURL(file);
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		try {
			await updateProfile.mutateAsync({
				businessName: businessName.trim(),
				address: address || undefined,
				phone: phone || undefined,
				logoUrl: logoUrl || undefined,
				utcOffsetMinutes,
				shiftReminderHour: Number(shiftReminderHour),
			});
			toast.success("Profil usaha disimpan");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Profil Usaha</CardTitle>
				<CardDescription>{description}</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={submit} className="flex flex-col gap-3">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="business-name">Nama Usaha</Label>
						<Input
							id="business-name"
							value={businessName}
							disabled={disabled}
							onChange={(e) => setBusinessName(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="business-address">Alamat</Label>
						<Input
							id="business-address"
							value={address}
							disabled={disabled}
							onChange={(e) => setAddress(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="business-phone">Telepon</Label>
						<Input
							id="business-phone"
							value={phone}
							disabled={disabled}
							onChange={(e) => setPhone(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="business-timezone">Zona Waktu</Label>
						<NativeSelect
							id="business-timezone"
							value={String(utcOffsetMinutes)}
							disabled={disabled}
							onChange={(e) => setUtcOffsetMinutes(Number(e.target.value))}
						>
							<NativeSelectOption value="420">WIB (UTC+7)</NativeSelectOption>
							<NativeSelectOption value="480">WITA (UTC+8)</NativeSelectOption>
							<NativeSelectOption value="540">WIT (UTC+9)</NativeSelectOption>
							<NativeSelectOption value="0">UTC</NativeSelectOption>
						</NativeSelect>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="shift-reminder-hour">Jam Pengingat Rekap Shift</Label>
						<NativeSelect
							id="shift-reminder-hour"
							value={shiftReminderHour}
							disabled={disabled}
							onChange={(e) => setShiftReminderHour(e.target.value)}
						>
							{Array.from({ length: 24 }, (_, hour) => (
								<NativeSelectOption key={hour} value={String(hour)}>
									{String(hour).padStart(2, "0")}:00
								</NativeSelectOption>
							))}
						</NativeSelect>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="business-logo">Logo (PNG/JPG, maks 2MB)</Label>
						<div className="flex items-center gap-3">
							{logoUrl && (
								// biome-ignore lint/performance/noImgElement: data URL, not a remote asset
								<img
									src={logoUrl}
									alt="Logo usaha"
									className="h-12 w-auto rounded border object-contain p-1"
								/>
							)}
							<Input
								id="business-logo"
								type="file"
								accept="image/png,image/jpeg"
								disabled={disabled}
								onChange={(e) => pickLogo(e.target.files?.[0])}
							/>
							{logoUrl && (
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={disabled}
									onClick={() => setLogoUrl("")}
								>
									Hapus Logo
								</Button>
							)}
						</div>
					</div>
					<Button type="submit" disabled={disabled || updateProfile.isPending}>
						{updateProfile.isPending ? "Menyimpan..." : "Simpan Profil"}
					</Button>
				</form>
			</CardContent>
		</Card>
	);
}

function RentCard({
	rent,
	isOwner,
}: {
	rent: RentSettingRow | null;
	isOwner: boolean;
}) {
	const updateRent = useUpdateRentSetting();
	const syncRent = useSyncRent();
	const [rentAmount, setRentAmount] = useState(
		rent ? String(rent.amount ?? "") : "",
	);
	const [rentMethod, setRentMethod] = useState<"CASH" | "TRANSFER">(
		rent?.method ?? "CASH",
	);
	const [rentActive, setRentActive] = useState(Boolean(rent?.isActive ?? true));

	async function save(e: React.FormEvent) {
		e.preventDefault();
		const value = Number(rentAmount);
		if (!value || value <= 0) {
			toast.error("Nominal sewa harus lebih dari 0");
			return;
		}
		try {
			await updateRent.mutateAsync({
				amount: value,
				method: rentMethod,
				isActive: rentActive,
			});
			toast.success("Pengaturan sewa disimpan");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function runSync() {
		try {
			const result = await syncRent.mutateAsync();
			const created = result.results.reduce((s, r) => s + r.created, 0);
			toast.success(`Sinkronisasi selesai. ${created} sewa dicatat.`);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal sinkronisasi");
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Sewa Otomatis</CardTitle>
				<CardDescription>
					Dipotong sekali per hari. Sinkronisasi berjalan otomatis harian lewat
					cron.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={save} className="flex flex-col gap-3">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="rent-amount">Nominal Sewa Harian (Rp)</Label>
						<Input
							id="rent-amount"
							type="number"
							min={0}
							inputMode="numeric"
							value={rentAmount}
							disabled={!isOwner}
							onChange={(e) => setRentAmount(e.target.value)}
						/>
					</div>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="rent-method">Sumber Saldo</Label>
						<NativeSelect
							id="rent-method"
							className="w-full"
							value={rentMethod}
							disabled={!isOwner}
							onChange={(e) =>
								setRentMethod(e.target.value as "CASH" | "TRANSFER")
							}
						>
							<NativeSelectOption value="CASH">Cash</NativeSelectOption>
							<NativeSelectOption value="TRANSFER">Transfer</NativeSelectOption>
						</NativeSelect>
					</div>
					<div className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm">
						<span>Aktifkan sewa otomatis</span>
						<Switch
							checked={rentActive}
							disabled={!isOwner}
							onCheckedChange={setRentActive}
						/>
					</div>
					{rent?.effectiveFrom && (
						<p className="text-xs text-muted-foreground">
							Berlaku sejak {formatDate(rent.effectiveFrom)} ·{" "}
							{formatRupiah(rent.amount)}/hari
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						<Button type="submit" disabled={!isOwner || updateRent.isPending}>
							{updateRent.isPending ? "Menyimpan..." : "Simpan Sewa"}
						</Button>
						<Button
							type="button"
							variant="outline"
							disabled={!isOwner || syncRent.isPending}
							onClick={runSync}
						>
							{syncRent.isPending ? "Menyinkronkan..." : "Sinkronkan Sekarang"}
						</Button>
					</div>
				</form>
			</CardContent>
		</Card>
	);
}
