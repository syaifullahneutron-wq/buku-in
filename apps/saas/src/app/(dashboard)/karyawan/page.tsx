import type { Metadata } from "next";
import { KaryawanPage } from "./_components/KaryawanPage/KaryawanPage";

export const metadata: Metadata = { title: "Karyawan" };

export default function Page() {
	return <KaryawanPage />;
}
