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
import { toast } from "sonner";
import {
	useAddAttendanceRecord,
	useAttendance,
	useCreateAttendanceImport,
	useEmployees,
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
	const createImport = useCreateAttendanceImport();
	const addRecord = useAddAttendanceRecord();

	const [fileName, setFileName] = useState("");
	const [periodStart, setPeriodStart] = useState(toDateInput(new Date()));
	const [periodEnd, setPeriodEnd] = useState(toDateInput(new Date()));

	const [importId, setImportId] = useState("");
	const [employeeId, setEmployeeId] = useState("");
	const [date, setDate] = useState(toDateInput(new Date()));
	const [statusKehadiran, setStatusKehadiran] = useState("Hadir");
	const [jamMasuk, setJamMasuk] = useState("");
	const [jamPulang, setJamPulang] = useState("");

	async function submitImport(e: React.FormEvent) {
		e.preventDefault();
		if (!fileName.trim()) {
			toast.error("Nama file wajib diisi");
			return;
		}
		try {
			const result: { id?: string } = await createImport.mutateAsync({
				fileName: fileName.trim(),
				fileUrl: `manual/${fileName.trim()}`,
				periodStart: new Date(periodStart),
				periodEnd: new Date(periodEnd),
			});
			toast.success("Periode absensi dibuat");
			setFileName("");
			if (result?.id) setImportId(result.id);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function submitRecord(e: React.FormEvent) {
		e.preventDefault();
		if (!importId || !employeeId) {
			toast.error("Pilih periode dan karyawan");
			return;
		}
		try {
			await addRecord.mutateAsync({
				importId,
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
					Impor data absensi karyawan per periode.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Periode Absensi</CardTitle>
						<CardDescription>
							Catat periode, lalu isi baris absensi karyawan.
						</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-4">
						<form onSubmit={submitImport} className="flex flex-col gap-3">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-file-name">Nama File</Label>
								<Input
									id="attendance-file-name"
									placeholder="absensi-oktober.csv"
									value={fileName}
									onChange={(e) => setFileName(e.target.value)}
								/>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="attendance-period-start">Mulai</Label>
									<Input
										id="attendance-period-start"
										type="date"
										value={periodStart}
										onChange={(e) => setPeriodStart(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="attendance-period-end">Selesai</Label>
									<Input
										id="attendance-period-end"
										type="date"
										value={periodEnd}
										onChange={(e) => setPeriodEnd(e.target.value)}
									/>
								</div>
							</div>
							<Button type="submit" disabled={createImport.isPending}>
								{createImport.isPending ? "Menyimpan..." : "Buat Periode"}
							</Button>
						</form>

						<form onSubmit={submitRecord} className="flex flex-col gap-3 border-t pt-4">
							<p className="text-sm font-medium">Tambah Baris Absensi</p>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="attendance-import">Periode</Label>
								<NativeSelect
									id="attendance-import"
									className="w-full"
									value={importId}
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
							<div className="grid gap-3 sm:grid-cols-3">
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
							<Button type="submit" disabled={addRecord.isPending}>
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
											{formatDate(imp.periodStart)} -{" "}
											{formatDate(imp.periodEnd)}
										</p>
									</div>
									{imp.records.length > 0 ? (
										<ul className="mt-2 divide-y text-xs">
											{imp.records.map((rec) => (
												<li
													key={rec.id}
													className="flex justify-between py-1"
												>
													<span>{rec.employee?.fullName ?? "-"}</span>
													<span className="text-muted-foreground">
														{formatDate(rec.date)} ·{" "}
														{rec.statusKehadiran ?? "-"}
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
			</div>
		</section>
	);
}
