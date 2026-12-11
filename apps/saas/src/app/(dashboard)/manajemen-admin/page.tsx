import type { Metadata } from "next";
import { ManajemenAdminPage } from "./_components/ManajemenAdminPage/ManajemenAdminPage";

export const metadata: Metadata = { title: "Manajemen Admin" };

export default function Page() {
	return <ManajemenAdminPage />;
}
