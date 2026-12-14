"use client";

import { Button } from "@repo/ui/button";
import { Separator } from "@repo/ui/separator";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@repo/ui/sheet";
import { SidebarTrigger } from "@repo/ui/sidebar";
import { ThemeToggle } from "@repo/ui/theme-toggle";
import { Rocket, Menu } from "lucide-react";
import { useTranslations } from "next-intl";

import { DashboardMobileNav } from "../DashboardMobileNav/DashboardMobileNav";
import { UserProfile } from "@/components/profile/UserProfile/UserProfile";

export function DashboardHeader() {
	const t = useTranslations("nav");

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
						className="mr-2 data-[orientation=vertical]:h-4"
						orientation="vertical"
					/>
					<div className="flex items-center space-x-2">
						<Rocket className="size-6 text-primary" />
						<span className="text-xl font-bold">{t("brand")}</span>
					</div>
				</div>

				<div className="flex items-center space-x-4">
					<UserProfile mini={true} />
					<ThemeToggle />
				</div>
			</div>
		</header>
	);
}
