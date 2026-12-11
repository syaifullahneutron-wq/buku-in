import type { Metadata } from "next";
import { NotifikasiPage } from "./_components/NotifikasiPage/NotifikasiPage";

export const metadata: Metadata = { title: "Notifikasi" };

export default function Page() {
	return <NotifikasiPage />;
}
