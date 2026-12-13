import { redirect } from "next/navigation";
import { auth } from "@repo/auth";
import { headers } from "next/headers";

export default async function AuthLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const headerList = await headers();
	const session = await auth.api.getSession({ headers: headerList });

	if (session?.user.isBanned) {
		return <>{children}</>;
	}

	if (session?.user?.id) {
		redirect("/dashboard");
	}

	return <>{children}</>;
}