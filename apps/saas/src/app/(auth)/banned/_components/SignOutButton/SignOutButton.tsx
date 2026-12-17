"use client";

import { Button } from "@repo/ui/button";
import { useSignOut } from "@/hooks/useSignOut";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export function SignOutButton() {
	const t = useTranslations("banned");
	const router = useRouter();
	const { mutateAsync } = useSignOut();

	const handleSignOut = async () => {
		await mutateAsync();
		router.push("/sign-in");
	};

	return (
		<Button
			className="w-fit bg-card hover:bg-sidebar-accent"
			onClick={handleSignOut}
		>
			{t("goLanding")}
		</Button>
	);
}
