import type { Metadata } from "next";
import { PengaturanPage } from "./_components/PengaturanPage/PengaturanPage";

export const metadata: Metadata = { title: "Pengaturan" };

export default function Page() {
	return <PengaturanPage />;
}
