import type { Metadata } from "next";
import { PenggajianPage } from "./_components/PenggajianPage/PenggajianPage";

export const metadata: Metadata = { title: "Penggajian" };

export default function Page() {
	return <PenggajianPage />;
}
