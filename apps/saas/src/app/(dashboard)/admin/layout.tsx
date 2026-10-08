import { AdminContextProvider } from "@/app/(dashboard)/admin/_contexts/adminContext";
import { AccessDenied } from "@/components/dashboard/AccessDenied/AccessDenied";
import { auth } from "@repo/auth";
import { $Enums } from "@repo/database/enums";
import { headers } from "next/headers";

export default async function AdminLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session || session.user.role !== $Enums.Role.ADMIN) {
		return <AccessDenied />;
	}

	return <AdminContextProvider>{children}</AdminContextProvider>;
}
