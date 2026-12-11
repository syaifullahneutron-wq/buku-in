import type { Metadata } from "next";
import { KategoriPage } from "./_components/KategoriPage/KategoriPage";

export const metadata: Metadata = { title: "Kategori" };

export default function Page() {
	return <KategoriPage />;
}
