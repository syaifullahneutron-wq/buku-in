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
	SidebarRail,
} from "@repo/ui/sidebar";
import { BukuInLogo } from "@repo/ui/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserProfile } from "@/components/profile/UserProfile/UserProfile";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";
import {
	financeItems,
	type NavItem,
	ownerItems,
	settingItems,
} from "../nav-items";

export function DashboardSideNav() {
	const pathname = usePathname();
	const { user } = useUser();
	// The session is only known on the client, so keep the first render identical
	// to the server output to avoid a hydration mismatch.
	const hydrated = useHydrated();
	const isOwner = hydrated && user?.user.appRole === "OWNER";

	const visible = (items: NavItem[]) =>
		items.filter((item) => !item.ownerOnly || isOwner);

	const isActive = (url: string) =>
		pathname === url || pathname.startsWith(`${url}/`);

	return (
		<Sidebar collapsible="icon" variant="floating">
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link href="/dashboard">
								<div className="flex size-8 items-center justify-center rounded-lg bg-emerald-600">
									<BukuInLogo className="h-5 w-auto text-white" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
									<span className="truncate font-semibold text-white">BUKU-IN</span>
									<span className="truncate text-xs text-slate-400">
										Keuangan Toko
									</span>
								</div>
							</Link>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupLabel>Keuangan</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{visible(financeItems).map((item) => (
								<NavRow
									key={item.url}
									item={item}
									active={isActive(item.url)}
								/>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>

				{isOwner && (
					<SidebarGroup>
						<SidebarGroupLabel>Karyawan</SidebarGroupLabel>
						<SidebarGroupContent>
							<SidebarMenu>
								{visible(ownerItems).map((item) => (
									<NavRow
										key={item.url}
										item={item}
										active={isActive(item.url)}
									/>
								))}
							</SidebarMenu>
						</SidebarGroupContent>
					</SidebarGroup>
				)}

				<SidebarGroup>
					<SidebarGroupLabel>Sistem</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{visible(settingItems).map((item) => (
								<NavRow
									key={item.url}
									item={item}
									active={isActive(item.url)}
								/>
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
			<SidebarRail />
		</Sidebar>
	);
}

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
	return (
		<SidebarMenuItem>
			<SidebarMenuButton asChild isActive={active} tooltip={item.title}>
				<Link href={item.url}>
					<item.icon />
					<span>{item.title}</span>
				</Link>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}
