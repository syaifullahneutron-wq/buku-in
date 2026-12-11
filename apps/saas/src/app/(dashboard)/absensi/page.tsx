import type { Metadata } from "next";
import { AbsensiPage } from "./_components/AbsensiPage/AbsensiPage";

export const metadata: Metadata = { title: "Absensi" };

export default function Page() {
	return <AbsensiPage />;
}
