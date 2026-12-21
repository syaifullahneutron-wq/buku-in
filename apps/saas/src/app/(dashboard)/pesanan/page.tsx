import type { Metadata } from "next";
import { PesananPage } from "./_components/PesananPage/PesananPage";

export const metadata: Metadata = { title: "Pesanan" };

export default function Page() {
	return <PesananPage />;
}
