"use client";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@repo/ui/sidebar";
import {
	CreditCard,
	Rocket,
	HardDrive,
	HelpCircle,
	Home,
	Info,
	MessageSquare,
	ShieldCheck,
	ShieldPlus,
	User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

import { UserProfile } from "@/components/profile/UserProfile/UserProfile";
import { clientEnv } from "@repo/env/client";
import { Authorization } from "../Authorization/Authorization";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@repo/ui/accordion";
import { cn } from "@repo/ui/cn";

export function DashboardSideNav() {
	const t = useTranslations("nav");
	const locale = useLocale();
	const pathname = usePathname();
	const isAdminRoute = pathname?.startsWith("/admin");

	const items = [
		{
			title: t("dashboard"),
			url: "/dashboard",
			icon: Home,
		},
		{
			title: t("ai"),
			url: "/ai",
			icon: MessageSquare,
		},
		{
			title: t("storage"),
			url: "/storage",
			icon: HardDrive,
		},
		{
			title: t("billing"),
			url: "/billing",
			icon: CreditCard,
		},
		{
			title: t("profile"),
			url: "/profile",
			icon: User,
		},
	];

	const supportItems = [
		{
			title: t("help"),
			url: `${clientEnv.NEXT_PUBLIC_DOCS_URL.replace(/\/$/, "")}/${locale}`,
			icon: HelpCircle,
		},
	];

	const adminLinks = [
		{
			title: t("overview"),
			url: "/admin",
			icon: ShieldPlus,
			description: t("overviewHint"),
		},
		{
			title: t("users"),
			url: "/admin/users",
			icon: Info,
			description: t("usersHint"),
		},
	];

	return (
		<Sidebar>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link href={clientEnv.NEXT_PUBLIC_MARKETING_URL}>
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
									<Rocket className="size-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">
										{t("brand")}
									</span>
									<span className="truncate text-xs">
										{t("tagline")}
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>{t("platform")}</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{items.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton
										asChild
										isActive={pathname === item.url}
									>
										<Link href={item.url}>
											<item.icon />
											<span>{item.title}</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
							<SidebarMenuItem key="admin">
								<Authorization allowedRoles={["ADMIN"]}>
									<Accordion
										type="single"
										collapsible
										defaultValue={
											isAdminRoute ? "admin" : undefined
										}
										className="w-full"
									>
										<AccordionItem
											value="admin"
											className="border-none"
										>
											<AccordionTrigger
												className={cn(
													"w-full flex items-start justify-start gap-2 p-2 text-sm text-muted-foreground transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&[data-state=open]]:rounded-b-none",
												)}
											>
												<ShieldCheck className="size-4 shrink-0 text-sidebar-accent-foreground" />
												<span className="text-sidebar-accent-foreground">
													{t("admin")}
												</span>
											</AccordionTrigger>
											<AccordionContent className="space-y-1 rounded-b-lg bg-muted/40 p-2">
												{adminLinks.map((link) => (
													<SidebarMenuButton
														key={link.url}
														asChild
														isActive={
															pathname ===
																link.url ||
															(pathname.startsWith(
																link.url + "/",
															) &&
																link.url !==
																	"/admin")
														}
														className="w-full justify-start gap-2 rounded-md px-2"
													>
														<Link
															href={link.url}
															className="flex w-full items-center gap-2 text-sm"
														>
															<link.icon className="size-4 shrink-0 text-sidebar-accent-foreground" />
															<span>
																{link.title}
															</span>
														</Link>
													</SidebarMenuButton>
												))}
											</AccordionContent>
										</AccordionItem>
									</Accordion>
								</Authorization>
							</SidebarMenuItem>
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
				<SidebarGroup>
					<SidebarGroupLabel>{t("support")}</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{supportItems.map((item) => (
								<SidebarMenuItem key={item.title}>
									<SidebarMenuButton asChild>
										<Link href={item.url}>
											<item.icon />
											<span>{item.title}</span>
										</Link>
									</SidebarMenuButton>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
			<SidebarFooter>
				<SidebarMenu>
					<SidebarMenuItem>
						<UserProfile />
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>
		</Sidebar>
	);
}
