"use client";

import { useState } from "react";
import { Badge } from "@repo/ui/badge";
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
	useCreateEmployee,
	useEmployees,
	useUpdateEmployee,
} from "@/hooks/usePayroll";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import { formatRupiah, toDateInput } from "@/lib/format";

export function KaryawanPage() {
	const { user, isLoading } = useUser();
	const isOwner = user?.user.appRole === "OWNER";
	const hydrated = useHydrated();
	const { data: employees } = useEmployees();
	const createEmployee = useCreateEmployee();
	const updateEmployee = useUpdateEmployee();
	const [editingId, setEditingId] = useState<string | null>(null);

	const [fullName, setFullName] = useState("");
	const [position, setPosition] = useState("");
	const [phone, setPhone] = useState("");
	const [address, setAddress] = useState("");
	const [shift, setShift] = useState<"" | "PAGI" | "MALAM">("");
	const [baseSalary, setBaseSalary] = useState("");
	const [startDate, setStartDate] = useState(toDateInput(new Date()));

	function resetForm() {
		setEditingId(null);
		setFullName("");
		setPosition("");
		setPhone("");
		setAddress("");
		setShift("");
		setBaseSalary("");
		setStartDate(toDateInput(new Date()));
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (!fullName.trim()) {
			toast.error("Nama wajib diisi");
			return;
		}
		const data = {
			fullName: fullName.trim(),
			position: position || undefined,
			phone: phone || undefined,
			address: address || undefined,
			shift: shift || undefined,
			baseSalary: Number(baseSalary) || 0,
			startDate: startDate ? new Date(startDate) : undefined,
		};
		try {
			if (editingId) {
				await updateEmployee.mutateAsync({ id: editingId, data });
				toast.success("Data karyawan diperbarui");
			} else {
				await createEmployee.mutateAsync({ ...data, status: "ACTIVE" });
				toast.success("Karyawan ditambahkan");
			}
			resetForm();
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	if (!hydrated || isLoading) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Karyawan</h1>
				<p className="text-sm text-muted-foreground">Memuat…</p>
			</section>
		);
	}

	if (!isOwner) {
		return (
			<section className="flex flex-col gap-2">
				<h1 className="text-2xl font-semibold tracking-tight">Karyawan</h1>
				<p className="text-sm text-muted-foreground">
					Hanya Owner yang dapat mengakses halaman ini.
				</p>
			</section>
		);
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Karyawan</h1>
				<p className="text-sm text-muted-foreground">
					Data karyawan untuk absensi dan penggajian.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>{editingId ? "Ubah Karyawan" : "Tambah Karyawan"}</CardTitle>
						<CardDescription>Gaji pokok dalam rupiah.</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={submit} className="flex flex-col gap-3">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="employee-name">Nama Lengkap</Label>
								<Input
									id="employee-name"
									value={fullName}
									onChange={(e) => setFullName(e.target.value)}
								/>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="employee-position">Jabatan</Label>
									<Input
										id="employee-position"
										placeholder="Operator cetak"
										value={position}
										onChange={(e) => setPosition(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="employee-phone">Telepon</Label>
									<Input
										id="employee-phone"
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
									/>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="employee-address">Alamat</Label>
									<Input
										id="employee-address"
										value={address}
										onChange={(e) => setAddress(e.target.value)}
									/>
								</div>
							</div>
							<div className="grid gap-3 sm:grid-cols-2">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="employee-shift">Shift</Label>
									<NativeSelect
										id="employee-shift"
										className="w-full"
										value={shift}
										onChange={(e) =>
											setShift(e.target.value as "" | "PAGI" | "MALAM")
										}
									>
										<NativeSelectOption value="">-</NativeSelectOption>
										<NativeSelectOption value="PAGI">Pagi</NativeSelectOption>
										<NativeSelectOption value="MALAM">
											Malam
										</NativeSelectOption>
									</NativeSelect>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="employee-start-date">Tanggal Masuk</Label>
									<Input
										id="employee-start-date"
										type="date"
										value={startDate}
										onChange={(e) => setStartDate(e.target.value)}
									/>
								</div>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="employee-base-salary">Gaji Pokok (Rp)</Label>
								<Input
									id="employee-base-salary"
									type="number"
									min={0}
									inputMode="numeric"
									value={baseSalary}
									onChange={(e) => setBaseSalary(e.target.value)}
								/>
							</div>
							<div className="flex gap-2">
								<Button
									type="submit"
									disabled={createEmployee.isPending || updateEmployee.isPending}
								>
									{editingId ? "Simpan Perubahan" : "Tambah"}
								</Button>
								{editingId && (
									<Button type="button" variant="ghost" onClick={resetForm}>
										Batal
									</Button>
								)}
							</div>
						</form>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Daftar Karyawan</CardTitle>
						<CardDescription>{employees?.length ?? 0} karyawan.</CardDescription>
					</CardHeader>
					<CardContent>
						{employees && employees.length > 0 ? (
							<ul className="divide-y">
								{employees.map((emp) => (
									<li
										key={emp.id}
										className="flex items-center justify-between gap-3 py-3"
									>
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<p className="truncate font-medium">{emp.fullName}</p>
												<Badge
													variant={
														emp.status === "ACTIVE" ? "default" : "secondary"
													}
												>
													{emp.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
												</Badge>
											</div>
											<p className="text-xs text-muted-foreground">
												{emp.position ?? "-"} ·{" "}
												{formatRupiah(emp.baseSalary)}
											</p>
										</div>
										<div className="flex shrink-0 gap-1">
											<Button
												size="sm"
												variant="ghost"
												onClick={() =>
													updateEmployee.mutate({
														id: emp.id,
														data: {
															status:
																emp.status === "ACTIVE"
																	? "INACTIVE"
																	: "ACTIVE",
														},
													})
												}
											>
												{emp.status === "ACTIVE" ? "Nonaktifkan" : "Aktifkan"}
											</Button>
											<Button
												size="sm"
												variant="ghost"
												onClick={() => {
													setEditingId(emp.id);
													setFullName(emp.fullName);
													setPosition(emp.position ?? "");
													setPhone(emp.phone ?? "");
													setAddress(emp.address ?? "");
													setShift(emp.shift ?? "");
													setBaseSalary(String(emp.baseSalary));
													setStartDate(
														emp.startDate ? toDateInput(emp.startDate) : "",
													);
												}}
											>
												Ubah
											</Button>
										</div>
									</li>
								))}
							</ul>
						) : (
							<p className="py-6 text-center text-sm text-muted-foreground">
								Belum ada karyawan.
							</p>
						)}
					</CardContent>
				</Card>
			</div>
		</section>
	);
}
