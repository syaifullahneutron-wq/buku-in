"use client";

import { useRef, useState } from "react";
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
import { toast } from "sonner";
import {
	downloadAttendanceTemplate,
	useAddAttendanceRecord,
	useAttendance,
	useEmployees,
	useImportAttendance,
} from "@/hooks/usePayroll";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatDate, toDateInput } from "@/lib/format";

export function AbsensiPage() {
	const { user, isLoading } = useUser();
	const isOwner = user?.user.appRole === "OWNER";
	const hydrated = useHydrated();
	const { data: imports } = useAttendance();
	const { data: employees } = useEmployees();
	const importFile = useImportAttendance();
	const addRecord = useAddAttendanceRecord();
	const fileRef = useRef<HTMLInputElement>(null);
	const [unmapped, setUnmapped] = useState<string[]>([]);
	const [pendingReplace, setPendingReplace] = useState<{
		file: File;
		message: string;
	} | null>(null);
	// PRD 3.C: the Owner can still add manual rows (izin, sakit, libur toko).
	const [importId, setImportId] = useState("");
	const [employeeId, setEmployeeId] = useState("");
	const [date, setDate] = useState(toDateInput(new Date()));
	const [statusKehadiran, setStatusKehadiran] = useState("Hadir");
	const [jamMasuk, setJamMasuk] = useState("");
	const [jamPulang, setJamPulang] = useState("");

	const activeImportId = importId || imports?.[0]?.id || "";

	async function submitRecord(e: React.FormEvent) {
		e.preventDefault();
		if (!activeImportId || !employeeId) {
			toast.error("Pilih periode dan karyawan");
			return;
		}
		try {
			await addRecord.mutateAsync({
				importId: activeImportId,
				employeeId,
				date: new Date(date),
				statusKehadiran,
				jamMasuk: jamMasuk || undefined,
				jamPulang: jamPulang || undefined,
			});
			toast.success("Baris absensi ditambahkan");
			setJamMasuk("");
			setJamPulang("");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function handleUpload(file: File | undefined, force = false) {
		if (!file) return;
		try {
			const result = await importFile.mutateAsync({ file, force });
			setUnmapped(result.unmapped);
			setPendingReplace(null);
			toast.success(
				result.saved === result.total
					? `${result.saved} baris absensi diimpor`
					: `${result.saved} dari ${result.total} baris diimpor`,
			);
		} catch (error) {
			// PRD 3.D: ask before replacing a period that already has data.
			if (error instanceof Error && "requiresConfirm" in error) {
				setPendingReplace({ file, message: error.message });
				return;
			}
			toast.error(error instanceof Error ? error.message : "Gagal mengimpor");
		} finally {
			if (fileRef.current) fileRef.current.value = "";
		}
	}

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Absensi</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Absensi</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Absensi</h1>
				<p className="text-sm text-muted-foreground">
					Unggah file Excel hasil ekspor mesin fingerprint.
				</p>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>Impor Absensi</CardTitle>
					<CardDescription>
						Pakai template BUKU-IN supaya kolom dan statusnya terbaca. Baris
						yang namanya tidak cocok dengan data karyawan tidak dihitung.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					<div className="flex flex-wrap gap-2">
						<input
							ref={fileRef}
							type="file"
							accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
							className="hidden"
							onChange={(e) => handleUpload(e.target.files?.[0])}
						/>
						<Button
							onClick={() => fileRef.current?.click()}
							disabled={importFile.isPending}
						>
							{importFile.isPending ? "Mengimpor…" : "Unggah File Absensi"}
						</Button>
						<Button
							variant="outline"
							onClick={downloadAttendanceTemplate}
						>
							Unduh Template Excel
						</Button>
					</div>
					{unmapped.length > 0 && (
						<div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
							<p className="font-medium">
								{unmapped.length} nama belum cocok dengan data karyawan:
							</p>
							<p className="text-muted-foreground">
								{unmapped.join(", ")}. Perbaiki nama/ID di file atau tambahkan
								karyawannya, lalu unggah ulang.
							</p>
						</div>
					)}
					{pendingReplace && (
						<div className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
							<p className="font-medium">Ganti data periode ini?</p>
							<p className="text-muted-foreground">{pendingReplace.message}</p>
							<div className="mt-2 flex gap-2">
								<Button
									size="sm"
									onClick={() => handleUpload(pendingReplace.file, true)}
									disabled={importFile.isPending}
								>
									Ganti Data
								</Button>
								<Button
									size="sm"
									variant="outline"
									onClick={() => setPendingReplace(null)}
								>
									Batal
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Tambah Baris Manual</CardTitle>
					<CardDescription>
						Untuk izin, sakit, atau libur toko. Pilih periode yang sudah ada.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={submitRecord} className="flex flex-col gap-3">
						<div className="grid gap-3 sm:grid-cols-2">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-import">Periode</Label>
								<NativeSelect
									id="attendance-import"
									className="w-full"
									value={activeImportId}
									onChange={(e) => setImportId(e.target.value)}
								>
									<NativeSelectOption value="">Pilih periode</NativeSelectOption>
									{(imports ?? []).map((imp) => (
										<NativeSelectOption key={imp.id} value={imp.id}>
											{imp.fileName} ({formatDate(imp.periodStart)})
										</NativeSelectOption>
									))}
								</NativeSelect>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-employee">Karyawan</Label>
								<NativeSelect
									id="attendance-employee"
									className="w-full"
									value={employeeId}
									onChange={(e) => setEmployeeId(e.target.value)}
								>
									<NativeSelectOption value="">Pilih karyawan</NativeSelectOption>
									{(employees ?? []).map((emp) => (
										<NativeSelectOption key={emp.id} value={emp.id}>
											{emp.fullName}
										</NativeSelectOption>
									))}
								</NativeSelect>
							</div>
						</div>
						<div className="grid gap-3 sm:grid-cols-4">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-date">Tanggal</Label>
								<Input
									id="attendance-date"
									type="date"
									value={date}
									onChange={(e) => setDate(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-clock-in">Jam Masuk</Label>
								<Input
									id="attendance-clock-in"
									type="time"
									value={jamMasuk}
									onChange={(e) => setJamMasuk(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-clock-out">Jam Pulang</Label>
								<Input
									id="attendance-clock-out"
									type="time"
									value={jamPulang}
									onChange={(e) => setJamPulang(e.target.value)}
								/>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-status">Status Kehadiran</Label>
								<NativeSelect
									id="attendance-status"
									className="w-full"
									value={statusKehadiran}
									onChange={(e) => setStatusKehadiran(e.target.value)}
								>
									<NativeSelectOption value="Hadir">Hadir</NativeSelectOption>
									<NativeSelectOption value="Izin">Izin</NativeSelectOption>
									<NativeSelectOption value="Sakit">Sakit</NativeSelectOption>
									<NativeSelectOption value="Alpha">Alpha</NativeSelectOption>
								</NativeSelect>
							</div>
						</div>
						<Button
							type="submit"
							className="self-start"
							disabled={addRecord.isPending}
						>
							{addRecord.isPending ? "Menyimpan..." : "Tambah Baris"}
						</Button>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>Riwayat Absensi</CardTitle>
					<CardDescription>
						{imports?.length ?? 0} periode tercatat.
					</CardDescription>
				</CardHeader>
				<CardContent className="flex flex-col gap-3">
					{imports && imports.length > 0 ? (
						imports.map((imp) => (
							<div key={imp.id} className="rounded-md border p-3">
								<div className="flex items-center justify-between gap-2">
									<p className="text-sm font-medium">{imp.fileName}</p>
									<p className="text-xs text-muted-foreground">
										{formatDate(imp.periodStart)} - {formatDate(imp.periodEnd)}
									</p>
								</div>
								<div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
									<span>
										Diunggah {formatDate(imp.uploadedAt)}
										{imp.uploaderName ? ` oleh ${imp.uploaderName}` : ""}
									</span>
									<a
										className="underline underline-offset-4 hover:text-foreground"
										href={`/api/payroll/attendance/imports/${imp.id}/file`}
									>
										Unduh file
									</a>
								</div>
								{imp.records.length > 0 ? (
									<ul className="mt-2 divide-y text-xs">
										{imp.records.map((rec) => (
											<li key={rec.id} className="flex justify-between py-1">
												<span>{rec.employee?.fullName ?? "-"}</span>
												<span className="text-muted-foreground">
													{formatDate(rec.date)} ·{" "}
													{rec.statusKehadiran ?? "-"}
													{rec.statusKetepatan
														? ` · ${rec.statusKetepatan}`
														: ""}
												</span>
											</li>
										))}
									</ul>
								) : (
									<p className="mt-2 text-xs text-muted-foreground">
										Belum ada baris.
									</p>
								)}
							</div>
						))
					) : (
						<p className="py-6 text-center text-sm text-muted-foreground">
							Belum ada data absensi.
						</p>
					)}
				</CardContent>
			</Card>
		</section>
	);
}
