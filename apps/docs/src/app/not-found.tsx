import { Home } from "lucide-react";
import Link from "next/link";
import { cookies } from "next/headers";
import { defaultLocale, isLocale, localeCookieName } from "@repo/i18n";

import { Button } from "@repo/ui/button";
import { DotPattern } from "@repo/ui/dot-pattern";
import { cn } from "@repo/ui/cn";

const copy = {
	en: {
		title: "Page not found",
		description:
			"The page you're looking for doesn't exist or may have been moved.",
		backHome: "Back to docs",
	},
	id: {
		title: "Halaman tidak ditemukan",
		description:
			"Halaman yang Anda cari tidak ada atau mungkin telah dipindahkan.",
		backHome: "Kembali ke dokumentasi",
	},
};

export default async function NotFound() {
	const cookieStore = await cookies();
	const cookieLocale = cookieStore.get(localeCookieName)?.value;
	const locale = isLocale(cookieLocale) ? cookieLocale : defaultLocale;
	const t = copy[locale];

	return (
		<html lang={locale} suppressHydrationWarning>
			<body className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 antialiased">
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
						{t.title}
					</h1>

					<p className="mt-4 max-w-sm text-lg text-balance text-muted-foreground">
						{t.description}
					</p>

					<div className="mt-10">
						<Button asChild size="lg" className="px-8">
							<Link href={`/${locale}`}>
								<Home className="size-4" />
								{t.backHome}
							</Link>
						</Button>
					</div>
				</div>
			</body>
		</html>
	);
}
