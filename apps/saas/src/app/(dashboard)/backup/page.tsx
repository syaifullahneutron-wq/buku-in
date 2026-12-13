import type { Metadata } from "next";
import { BackupPage } from "./_components/BackupPage/BackupPage";

export const metadata: Metadata = { title: "Backup & Restore" };

export default function Page() {
	return <BackupPage />;
}
