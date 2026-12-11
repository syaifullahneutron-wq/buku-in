import type { Metadata } from "next";
import { PemasukanPage } from "./_components/PemasukanPage/PemasukanPage";

export const metadata: Metadata = { title: "Pemasukan" };

export default function Page() {
	return <PemasukanPage />;
}
