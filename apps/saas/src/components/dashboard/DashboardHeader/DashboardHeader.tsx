"use client";

import { Button } from "@repo/ui/button";
import { Separator } from "@repo/ui/separator";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@repo/ui/sheet";
import { SidebarTrigger } from "@repo/ui/sidebar";
import { ThemeToggle } from "@repo/ui/theme-toggle";
import { BukuInLogo } from "@repo/ui/logo";
import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { DashboardMobileNav } from "../DashboardMobileNav/DashboardMobileNav";
import { financeItems, ownerItems, settingItems } from "../nav-items";
import { UserProfile } from "@/components/profile/UserProfile/UserProfile";

const PAGE_TITLES = [...financeItems, ...ownerItems, ...settingItems];

export function DashboardHeader() {
	const t = useTranslations("nav");
	const pathname = usePathname();
	const pageTitle =
		PAGE_TITLES.find(
			(item) => pathname === item.url || pathname.startsWith(`${item.url}/`),
		)?.title ?? "";

	return (
		<header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/70 backdrop-blur-xl supports-[backdrop-filter]:bg-background/55">
			<div className="flex h-16 items-center justify-between px-4">
				<div className="flex items-center space-x-4">
					<SidebarTrigger className="-ml-1 hidden md:flex" />
					<Sheet>
						<SheetTrigger asChild>
							<Button
								className="md:hidden"
								size="icon"
								variant="ghost"
							>
								<Menu className="size-5" />
								<span className="sr-only">
									{t("toggleMenu")}
								</span>
							</Button>
						</SheetTrigger>
						<SheetContent
							className="w-80 max-w-[85vw] border-r bg-background/80 p-0 backdrop-blur-2xl"
							side="left"
						>
							<SheetTitle className="sr-only">
								{t("navigationMenu")}
							</SheetTitle>
							<DashboardMobileNav />
						</SheetContent>
					</Sheet>
					<Separator
						className="mr-2 hidden data-[orientation=vertical]:h-4 md:block"
						orientation="vertical"
					/>
					{/* Mobile: the only brand mark while the sidebar is hidden. */}
					<div className="flex items-center space-x-2 md:hidden">
						<BukuInLogo className="h-6 w-auto text-foreground" />
						<span className="text-xl font-bold">{t("brand")}</span>
					</div>
					<span className="hidden text-sm font-medium text-muted-foreground md:block">
						{pageTitle}
					</span>
				</div>

				<div className="flex items-center space-x-4">
					<UserProfile mini={true} />
					<ThemeToggle />
				</div>
			</div>
		</header>
	);
}
