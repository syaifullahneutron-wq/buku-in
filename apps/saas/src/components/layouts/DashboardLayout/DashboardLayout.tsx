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
			<IdleLogout />
			{/* Hide sidebar on mobile */}
			<div className="hidden md:block">
				<DashboardSideNav />
			</div>
			<SidebarInset>
				<DashboardHeader />
				<div className="flex flex-1 flex-col gap-4 p-4 pt-0">
					{children}
				</div>
			</SidebarInset>
		</SidebarProvider>
	);
}
