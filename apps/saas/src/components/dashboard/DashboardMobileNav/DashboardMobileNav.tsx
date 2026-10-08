"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { Button } from "@repo/ui/button";
import { ScrollArea } from "@repo/ui/scroll-area";
import { Skeleton } from "@repo/ui/skeleton";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@repo/ui/accordion";
import {
	CreditCard,
	HardDrive,
	HelpCircle,
	Home,
	Info,
	LogOut,
	MessageSquare,
	ShieldCheck,
	ShieldPlus,
	User,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useUserContext } from "@/providers/userContext";
import { Authorization } from "../Authorization/Authorization";
import { cn } from "@repo/ui/cn";
import { useSignOut } from "@/hooks/useSignOut";
import { clientEnv } from "@repo/env/client";
import { useLocale, useTranslations } from "next-intl";

export function DashboardMobileNav() {
	const t = useTranslations("nav");
	const locale = useLocale();
	const { user, isLoading } = useUserContext();
	const router = useRouter();
	const pathname = usePathname();
	const isAdminRoute = pathname?.startsWith("/admin");
	const { mutateAsync } = useSignOut();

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

	const handleSignOut = async () => {
		await mutateAsync();
		router.push("/sign-in");
	};

	// Get user's initials for avatar fallback
	const initials = user?.user.name
		? user?.user.name.charAt(0).toUpperCase()
		: "U";

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden">
			{/* User Profile Section */}
			<div className="shrink-0 border-b px-6 py-4">
				<div className="flex items-center gap-4">
					{isLoading ? (
						<>
							<Skeleton className="size-12 rounded-full" />
							<div className="flex-1 min-w-0">
								<Skeleton className="h-5 w-32" />
								<Skeleton className="mt-1 h-4 w-40" />
							</div>
						</>
					) : (
						<>
							<Avatar className="size-12 shrink-0">
								<AvatarImage
									alt="Avatar"
									src={
										user?.user.image ||
										"/placeholder-user.jpg"
									}
								/>
								<AvatarFallback>{initials}</AvatarFallback>
							</Avatar>
							<div className="flex-1 min-w-0">
								<h2 className="truncate font-semibold">
									{user?.user.name || t("anonymous")}
								</h2>
								<p className="truncate text-sm text-muted-foreground">
									{user?.user.email || t("noEmail")}
								</p>
							</div>
						</>
					)}
				</div>
			</div>

			{/* Navigation */}
			<ScrollArea className="flex-1 min-h-0">
				<div className="grid grid-cols-1 gap-px divide-y p-1 sm:grid-cols-2 md:grid-cols-3">
					{/* Platform section */}
					<div className="space-y-1 p-3">
						<h4 className="mb-3 px-2 text-sm font-medium">
							{t("platform")}
						</h4>
						<div className="grid gap-1">
							{items.map((item) => (
								<Button
									key={item.title}
									asChild
									className="w-full justify-start gap-2"
									variant={
										pathname === item.url
											? "secondary"
											: "ghost"
									}
								>
									<Link
										href={item.url}
										className="flex items-center gap-2 min-w-0"
									>
										<item.icon className="size-4 shrink-0" />
										<span className="truncate">
											{item.title}
										</span>
									</Link>
								</Button>
							))}
						</div>
					</div>

					{/* Admin section */}
					<Authorization allowedRoles={["ADMIN"]}>
						<div className="space-y-1 p-3">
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
											"w-full flex items-center justify-start gap-2 p-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground data-[state=open]:rounded-b-none",
										)}
									>
										<ShieldCheck className="size-4 shrink-0" />
										<span className="truncate">{t("admin")}</span>
									</AccordionTrigger>
									<AccordionContent className="space-y-1 rounded-b-lg bg-muted/40 p-2">
										{adminLinks.map((link) => (
											<Button
												key={link.url}
												asChild
												variant={
													pathname === link.url ||
													(pathname.startsWith(
														link.url + "/",
													) &&
														link.url !== "/admin")
														? "secondary"
														: "ghost"
												}
												className="w-full justify-start gap-2 rounded-md px-2"
											>
												<Link
													href={link.url}
													className="flex w-full min-w-0 items-center gap-2 text-sm"
												>
													<link.icon className="size-4 shrink-0" />
													<span className="truncate">
														{link.title}
													</span>
												</Link>
											</Button>
										))}
									</AccordionContent>
								</AccordionItem>
							</Accordion>
						</div>
					</Authorization>

					{/* Support section */}
					<div className="space-y-1 p-3">
						<h4 className="mb-3 px-2 text-sm font-medium">
							{t("support")}
						</h4>
						<div className="grid gap-1">
							{supportItems.map((item) => (
								<Button
									key={item.title}
									asChild
									className="w-full justify-start gap-2"
									variant="ghost"
								>
									<Link
										href={item.url}
										className="flex items-center gap-2 min-w-0"
									>
										<item.icon className="size-4 shrink-0" />
										<span className="truncate">
											{item.title}
										</span>
									</Link>
								</Button>
							))}
							<Button
								size="sm"
								variant="outline"
								onClick={handleSignOut}
							>
								<LogOut className="mr-2 size-4" />
								{t("signOut")}
							</Button>
						</div>
					</div>
				</div>
			</ScrollArea>
		</div>
	);
}
