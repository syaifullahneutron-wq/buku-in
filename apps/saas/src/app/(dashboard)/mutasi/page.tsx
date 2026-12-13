import type { Metadata } from "next";
import { MutasiPage } from "./_components/MutasiPage/MutasiPage";

export const metadata: Metadata = { title: "Mutasi Saldo" };

export default function Page() {
	return <MutasiPage />;
}
