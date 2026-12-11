import type { Metadata } from "next";
import { PengeluaranPage } from "./_components/PengeluaranPage/PengeluaranPage";

export const metadata: Metadata = { title: "Pengeluaran" };

export default function Page() {
	return <PengeluaranPage />;
}
