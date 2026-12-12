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
	ArrowDownLeft,
	ArrowUpRight,
	Banknote,
	BarChart3,
	Bell,
	CalendarCheck,
	LayoutDashboard,
	Rss,
	Settings,
	ShieldCheck,
	Tags,
	Users,
	Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { UserProfile } from "@/components/profile/UserProfile/UserProfile";
import { useHydrated } from "@/hooks/useHydrated";
import { useUser } from "@/hooks/useUser";

type NavItem = {
	title: string;
	url: string;
	icon: typeof Rss;
	ownerOnly?: boolean;
};

const financeItems: NavItem[] = [
	{ title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
	{ title: "Pemasukan", url: "/pemasukan", icon: ArrowDownLeft },
	{ title: "Pengeluaran", url: "/pengeluaran", icon: ArrowUpRight },
	{ title: "Kategori", url: "/kategori", icon: Tags },
	{ title: "Laporan", url: "/laporan", icon: BarChart3 },
	{ title: "Notifikasi", url: "/notifikasi", icon: Bell },
];

const ownerItems: NavItem[] = [
	{ title: "Karyawan", url: "/karyawan", icon: Users, ownerOnly: true },
	{ title: "Absensi", url: "/absensi", icon: CalendarCheck, ownerOnly: true },
	{ title: "Penggajian", url: "/penggajian", icon: Banknote, ownerOnly: true },
];

const settingItems: NavItem[] = [
	{ title: "Pengaturan", url: "/pengaturan", icon: Settings },
	{
		title: "Manajemen Admin",
		url: "/manajemen-admin",
		icon: ShieldCheck,
		ownerOnly: true,
	},
];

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
		<Sidebar>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton asChild size="lg">
							<Link href="/dashboard">
								<div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
									<Wallet className="size-4" />
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">BUKU-IN</span>
									<span className="truncate text-xs">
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
		</Sidebar>
	);
}

function NavRow({ item, active }: { item: NavItem; active: boolean }) {
	return (
		<SidebarMenuItem>
			<SidebarMenuButton asChild isActive={active}>
				<Link href={item.url}>
					<item.icon />
					<span>{item.title}</span>
				</Link>
			</SidebarMenuButton>
		</SidebarMenuItem>
	);
}
