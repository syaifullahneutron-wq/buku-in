"use client";

import { RefreshCw } from "lucide-react";
import { useMemo } from "react";

import { Button } from "@repo/ui/button";
import { DotPattern } from "@repo/ui/dot-pattern";
import { cn } from "@repo/ui/cn";
import { errorLogging } from "@repo/monitoring";

const copy = {
	en: {
		title: "Something went wrong",
		description:
			"We've been notified and are already looking into it. Please try again in a moment.",
		tryAgain: "Try Again",
		contactSupport: "Contact support",
	},
	id: {
		title: "Terjadi kesalahan",
		description:
			"Kami sudah diberi tahu dan sedang menanganinya. Silakan coba lagi sebentar.",
		tryAgain: "Coba lagi",
		contactSupport: "Hubungi dukungan",
	},
};

function readLocale(): "en" | "id" {
	if (typeof document === "undefined") return "en";
	const match = document.cookie.match(/(?:^|; )NEXT_LOCALE=([^;]+)/);
	return match?.[1] === "id" ? "id" : "en";
}

export default function GlobalError({
	error,
}: {
	error: Error & { digest?: string };
}) {
	console.error("GlobalError", {
		error,
	});
	errorLogging({
		component: "GlobalError",
		error,
		context: {},
	});
	const locale = useMemo(() => readLocale(), []);
	const t = copy[locale];

	return (
		<html lang={locale} suppressHydrationWarning>
			<head>
				<script
					dangerouslySetInnerHTML={{
						__html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark');}catch(e){}})();`,
					}}
				/>
			</head>
			<body className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 antialiased">
				<DotPattern
					className={cn(
						"fill-foreground/6",
						"mask-[radial-gradient(ellipse_55%_45%_at_50%_40%,black,transparent)]",
					)}
				/>

				<div className="relative flex w-full max-w-lg flex-col items-center text-center">
					<span className="mb-6 text-sm font-medium text-muted-foreground">
						{error.digest ? `Error · ${error.digest}` : "Error"}
					</span>

					<h1 className="text-5xl font-semibold tracking-tight text-balance text-foreground sm:text-6xl">
						{t.title}
					</h1>

					<p className="mt-4 max-w-sm text-lg text-balance text-muted-foreground">
						{t.description}
					</p>

					<div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
						<Button
							size="lg"
							onClick={() => window.location.reload()}
							className="px-8"
						>
							<RefreshCw className="size-4" />
							{t.tryAgain}
						</Button>

						<a
							href="mailto:info@turbojet.com"
							className="text-sm font-medium text-primary hover:underline"
						>
							{t.contactSupport}
						</a>
					</div>
				</div>
			</body>
		</html>
	);
}
