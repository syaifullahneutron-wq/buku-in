"use client";

import { useState } from "react";

import { Button } from "@repo/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@repo/ui/sheet";
import { ThemeToggle } from "@repo/ui/theme-toggle";
import { Rocket, Menu } from "lucide-react";
import { cn } from "@repo/ui/cn";
import { clientEnv } from "@repo/env/client";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "../LocaleSwitcher/LocaleSwitcher";

export function Navbar() {
	const [isOpen, setIsOpen] = useState(false);
	const t = useTranslations("nav");
	const locale = useLocale();
	const navItems = [
		{ name: t("features"), href: "#features" },
		{ name: t("socialProof"), href: "#social-proof" },
		{ name: t("pricing"), href: "#pricing" },
		{ name: t("faq"), href: "#faq" },
	];
	const signInHref = `${clientEnv.NEXT_PUBLIC_SAAS_URL}/sign-in?locale=${locale}`;
	const signUpHref = `${clientEnv.NEXT_PUBLIC_SAAS_URL}/sign-up?locale=${locale}`;
	const docsHref = `${clientEnv.NEXT_PUBLIC_DOCS_URL.replace(/\/$/, "")}/${locale}`;

	return (
		<header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/60">
			<nav className="relative mx-auto flex h-14 max-w-6xl items-center justify-between px-6 lg:px-8">
				<Link className="flex items-center gap-2" href="/">
					<Rocket className="size-5 text-primary" />
					<span className="text-[15px] font-semibold tracking-tight">
						{t("brand")}
					</span>
				</Link>

				<div className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
					{navItems.map((item) => (
						<Link
							key={item.name}
							className={cn(
								"text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground",
							)}
							href={item.href}
						>
							{item.name}
						</Link>
					))}
					<a
						className={cn(
							"text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground",
						)}
						href={docsHref}
					>
						{t("docs")}
					</a>
				</div>

				<div className="hidden items-center gap-3 md:flex">
					<ThemeToggle />
					<LocaleSwitcher />
					<Button
						asChild
						variant="ghost"
						size="sm"
						className="text-[13px]"
					>
						<a href={signInHref}>{t("signIn")}</a>
					</Button>
					<Button asChild size="sm" className="px-4 text-[13px]">
						<a href={signUpHref}>{t("getStarted")}</a>
					</Button>
				</div>

				<Sheet open={isOpen} onOpenChange={setIsOpen}>
					<SheetTrigger asChild className="md:hidden">
						<Button size="icon" variant="ghost">
							<Menu className="size-5" />
						</Button>
					</SheetTrigger>
					<SheetContent side="top">
						<SheetTitle className="sr-only">{t("menu")}</SheetTitle>
						<div className="m-4 flex flex-col space-y-4">
							{navItems.map((item) => (
								<Link
									key={item.name}
									className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
									href={item.href}
									onClick={() => setIsOpen(false)}
								>
									{item.name}
								</Link>
							))}
							<a
								className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
								href={docsHref}
								onClick={() => setIsOpen(false)}
							>
								{t("docs")}
							</a>
							<div className="flex flex-col space-y-2 pt-4">
								<LocaleSwitcher />
								<Button asChild variant="ghost">
									<a href={signInHref}>{t("signIn")}</a>
								</Button>
								<Button asChild>
									<a href={signUpHref}>{t("getStarted")}</a>
								</Button>
							</div>
						</div>
					</SheetContent>
				</Sheet>
			</nav>
		</header>
	);
}
