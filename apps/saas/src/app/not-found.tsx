import { Home } from "lucide-react";
import Link from "next/link";
import { clientEnv } from "@repo/env/client";
import { getTranslations } from "next-intl/server";

import { Button } from "@repo/ui/button";
import { DotPattern } from "@repo/ui/dot-pattern";
import { cn } from "@repo/ui/cn";

export default async function NotFound() {
	const t = await getTranslations("errors");

	return (
		<div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6">
			<DotPattern
				className={cn(
					"fill-foreground/6",
					"mask-[radial-gradient(ellipse_55%_45%_at_50%_40%,black,transparent)]",
				)}
			/>

			<div className="relative flex w-full max-w-lg flex-col items-center text-center">
				<span className="mb-6 text-sm font-medium text-muted-foreground">
					404
				</span>

				<h1 className="text-5xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
					{t("notFoundTitle")}
				</h1>

				<p className="mt-4 max-w-sm text-lg text-balance text-muted-foreground">
					{t("notFoundDescription")}
				</p>

				<div className="mt-10">
					<Button asChild size="lg" className="px-8">
						<Link href={clientEnv.NEXT_PUBLIC_MARKETING_URL}>
							<Home className="size-4" />
							{t("backHome")}
						</Link>
					</Button>
				</div>
			</div>
		</div>
	);
}
