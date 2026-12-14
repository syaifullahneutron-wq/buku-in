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
	useCategories,
	useCreateCategory,
	useUpdateCategory,
} from "@/hooks/useFinance";
import type { CategoryRow } from "@/lib/finance-types";

export function KategoriPage() {
	const [kind, setKind] = useState<"income" | "expense">("income");
	const [name, setName] = useState("");
	const { data: categories } = useCategories();
	const createCategory = useCreateCategory();
	const updateCategory = useUpdateCategory();
	const [editing, setEditing] = useState<{ id: string; name: string } | null>(
		null,
	);

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (!name.trim()) {
			toast.error("Nama kategori wajib diisi");
			return;
		}
		try {
			await createCategory.mutateAsync({ kind, name: name.trim(), sortOrder: 0 });
			toast.success("Kategori ditambahkan");
			setName("");
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function saveEdit(categoryKind: "income" | "expense") {
		if (!editing || !editing.name.trim()) return;
		try {
			await updateCategory.mutateAsync({
				id: editing.id,
				data: { kind: categoryKind, name: editing.name.trim() },
			});
			toast.success("Kategori diperbarui");
			setEditing(null);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	async function toggleActive(category: CategoryRow, categoryKind: "income" | "expense") {
		try {
			await updateCategory.mutateAsync({
				id: category.id,
				data: { kind: categoryKind, isActive: !category.isActive },
			});
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	// PRD 2.C: the Owner arranges the order categories appear in. Stored rows may
	// share sortOrder (older data), so moving rewrites the whole list as 0..n-1.
	async function move(
		items: CategoryRow[],
		index: number,
		delta: -1 | 1,
		categoryKind: "income" | "expense",
	) {
		const target = items[index + delta];
		const current = items[index];
		if (!target || !current) return;
		const next = [...items];
		next[index] = target;
		next[index + delta] = current;
		try {
			await Promise.all(
				next.map((row, position) =>
					row.sortOrder === position
						? null
						: updateCategory.mutateAsync({
								id: row.id,
								data: { kind: categoryKind, sortOrder: position },
							}),
				),
			);
		} catch (error) {
			toast.error(error instanceof Error ? error.message : "Gagal menyimpan");
		}
	}

	return (
		<section className="flex flex-col gap-4">
			<div>
				<h1 className="text-2xl font-semibold tracking-tight">Kategori</h1>
				<p className="text-sm text-muted-foreground">
					Kelompokkan pemasukan dan pengeluaran.
				</p>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<Card>
					<CardHeader>
						<CardTitle>Tambah Kategori</CardTitle>
						<CardDescription>
							Kategori dipakai saat mencatat transaksi.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form onSubmit={submit} className="flex flex-col gap-3">
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="category-kind">Jenis</Label>
								<NativeSelect
									id="category-kind"
									className="w-full"
									value={kind}
									onChange={(e) =>
										setKind(e.target.value as "income" | "expense")
									}
								>
									<NativeSelectOption value="income">
										Pemasukan
									</NativeSelectOption>
									<NativeSelectOption value="expense">
										Pengeluaran
									</NativeSelectOption>
								</NativeSelect>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="category-name">Nama Kategori</Label>
								<Input
									id="category-name"
									placeholder="Contoh: Cetak & Fotokopi"
									value={name}
									onChange={(e) => setName(e.target.value)}
								/>
							</div>
							<Button type="submit" disabled={createCategory.isPending}>
								{createCategory.isPending ? "Menyimpan..." : "Tambah"}
							</Button>
						</form>
					</CardContent>
				</Card>

				<div className="grid gap-4">
					<Card>
						<CardHeader>
							<CardTitle>Kategori Pemasukan</CardTitle>
						</CardHeader>
						<CardContent>
							<CategoryList
								kind="income"
								items={categories?.income ?? []}
								editing={editing}
								setEditing={setEditing}
								onSave={saveEdit}
								onToggle={toggleActive}
								onMove={move}
							/>
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Kategori Pengeluaran</CardTitle>
						</CardHeader>
						<CardContent>
							<CategoryList
								kind="expense"
								items={categories?.expense ?? []}
								editing={editing}
								setEditing={setEditing}
								onSave={saveEdit}
								onToggle={toggleActive}
								onMove={move}
							/>
						</CardContent>
					</Card>
				</div>
			</div>
		</section>
	);
}

function CategoryList({
	kind,
	items,
	editing,
	setEditing,
	onSave,
	onToggle,
	onMove,
}: {
	kind: "income" | "expense";
	items: CategoryRow[];
	editing: { id: string; name: string } | null;
	setEditing: (value: { id: string; name: string } | null) => void;
	onSave: (kind: "income" | "expense") => void;
	onToggle: (category: CategoryRow, kind: "income" | "expense") => void;
	onMove: (
		items: CategoryRow[],
		index: number,
		delta: -1 | 1,
		kind: "income" | "expense",
	) => void;
}) {
	if (items.length === 0) {
		return (
			<p className="py-4 text-center text-sm text-muted-foreground">
				Belum ada kategori.
			</p>
		);
	}
	return (
		<ul className="divide-y">
			{items.map((item, index) => (
				<li
					key={item.id}
					className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm"
				>
					{editing?.id === item.id ? (
						<div className="flex flex-1 items-center gap-2">
							<Input
								value={editing.name}
								onChange={(e) =>
									setEditing({ id: item.id, name: e.target.value })
								}
								aria-label="Nama kategori"
							/>
							<Button size="sm" onClick={() => onSave(kind)}>
								Simpan
							</Button>
							<Button
								size="sm"
								variant="ghost"
								onClick={() => setEditing(null)}
							>
								Batal
							</Button>
						</div>
					) : (
						<>
							<span className="flex items-center gap-2">
								{item.name}
								{!item.isActive && <Badge variant="outline">Nonaktif</Badge>}
							</span>
							<span className="flex gap-1">
								<Button
									size="sm"
									variant="ghost"
									aria-label="Naikkan urutan"
									disabled={index === 0}
									onClick={() => onMove(items, index, -1, kind)}
								>
									↑
								</Button>
								<Button
									size="sm"
									variant="ghost"
									aria-label="Turunkan urutan"
									disabled={index === items.length - 1}
									onClick={() => onMove(items, index, 1, kind)}
								>
									↓
								</Button>
								<Button
									size="sm"
									variant="ghost"
									onClick={() => setEditing({ id: item.id, name: item.name })}
								>
									Ubah
								</Button>
								<Button
									size="sm"
									variant="ghost"
									onClick={() => onToggle(item, kind)}
								>
									{item.isActive ? "Nonaktifkan" : "Aktifkan"}
								</Button>
							</span>
						</>
					)}
				</li>
			))}
		</ul>
	);
}
