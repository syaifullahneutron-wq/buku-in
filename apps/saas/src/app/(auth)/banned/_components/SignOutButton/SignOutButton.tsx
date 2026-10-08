"use client";

import { Button } from "@repo/ui/button";
import { useSignOut } from "@/hooks/useSignOut";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { clientEnv } from "@repo/env/client";

export function SignOutButton() {
	const t = useTranslations("banned");
	const router = useRouter();
	const { mutateAsync } = useSignOut();

	const handleSignOut = async () => {
		await mutateAsync();
		router.push(clientEnv.NEXT_PUBLIC_MARKETING_URL);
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
