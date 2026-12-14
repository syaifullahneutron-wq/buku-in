import type React from "react";

import { SidebarInset, SidebarProvider } from "@repo/ui/sidebar";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader/DashboardHeader";
import { DashboardSideNav } from "@/components/dashboard/DashboardSideNav/DashboardSideNav";
import { IdleLogout } from "@/components/layouts/IdleLogout/IdleLogout";

type DashboardLayoutProps = {
	children: React.ReactNode;
};

export function DashboardLayout({ children }: DashboardLayoutProps) {
	return (
		<SidebarProvider>
			<div aria-hidden className="app-aurora" />
			<div aria-hidden className="app-grain" />
			<IdleLogout />
			{/* Hide sidebar on mobile */}
			<div className="hidden md:block">
				<DashboardSideNav />
			</div>
			<SidebarInset className="bg-transparent">
				<DashboardHeader />
				<div className="relative flex flex-1 flex-col gap-4 p-4 pt-2 md:p-6 md:pt-2">
					{children}
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
