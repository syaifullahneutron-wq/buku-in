import type { Metadata } from "next";
import { AuditLogPage } from "./_components/AuditLogPage/AuditLogPage";

export const metadata: Metadata = { title: "Audit Log" };

export default function Page() {
	return <AuditLogPage />;
}
