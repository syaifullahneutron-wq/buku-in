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
import { useCategories, useCreateCategory } from "@/hooks/useFinance";

export function KategoriPage() {
	const [kind, setKind] = useState<"income" | "expense">("income");
	const [name, setName] = useState("");
	const { data: categories } = useCategories();
	const createCategory = useCreateCategory();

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
							<CategoryList items={categories?.income ?? []} />
						</CardContent>
					</Card>
					<Card>
						<CardHeader>
							<CardTitle>Kategori Pengeluaran</CardTitle>
						</CardHeader>
						<CardContent>
							<CategoryList items={categories?.expense ?? []} />
						</CardContent>
					</Card>
				</div>
			</div>
		</section>
	);
}

function CategoryList({ items }: { items: Array<{ id: string; name: string }> }) {
	if (items.length === 0) {
		return (
			<p className="py-4 text-center text-sm text-muted-foreground">
				Belum ada kategori.
			</p>
		);
	}
	return (
		<ul className="divide-y">
			{items.map((item) => (
				<li key={item.id} className="py-2 text-sm">
					{item.name}
				</li>
			))}
		</ul>
	);
}
