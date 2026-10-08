import { redirect } from "next/navigation";
import { features } from "@repo/shared/features";
import { auth } from "@repo/auth";
import { db } from "@repo/database";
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

	if (features.onboardingFlow && session?.user?.id) {
		const user = await db.user.findUnique({
			where: { id: session.user.id },
			select: { hasOnboarded: true },
		});
		if (user?.hasOnboarded) {
			redirect("/dashboard");
		}
	}

	return <>{children}</>;
}
