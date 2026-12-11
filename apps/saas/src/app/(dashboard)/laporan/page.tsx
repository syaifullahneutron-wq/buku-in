import type { Metadata } from "next";
import { LaporanPage } from "./_components/LaporanPage/LaporanPage";

export const metadata: Metadata = { title: "Laporan" };

export default function Page() {
	return <LaporanPage />;
}
