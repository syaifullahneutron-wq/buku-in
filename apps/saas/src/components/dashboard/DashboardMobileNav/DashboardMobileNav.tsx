"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { Button } from "@repo/ui/button";
import { BukuInLogo } from "@repo/ui/logo";
import { ScrollArea } from "@repo/ui/scroll-area";
import { Skeleton } from "@repo/ui/skeleton";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useSignOut } from "@/hooks/useSignOut";
import { useHydrated } from "@/hooks/useHydrated";
import { useUserContext } from "@/providers/userContext";
import { financeItems, ownerItems, settingItems } from "../nav-items";

export function DashboardMobileNav() {
	const { user, isLoading } = useUserContext();
	const router = useRouter();
	const pathname = usePathname();
	const hydrated = useHydrated();
	const { mutateAsync } = useSignOut();
	const isOwner = hydrated && user?.user.appRole === "OWNER";

	const items = [...financeItems, ...ownerItems, ...settingItems].filter(
		(item) => !item.ownerOnly || isOwner,
	);

	const handleSignOut = async () => {
		await mutateAsync();
		router.push("/sign-in");
	};

	const initials = user?.user.name ? user.user.name.charAt(0).toUpperCase() : "U";

	return (
		<div className="flex h-full min-h-0 flex-col overflow-hidden">
			<div className="shrink-0 border-b px-6 py-4">
				<Link className="mb-4 flex items-center gap-2" href="/dashboard">
					<span className="flex size-8 items-center justify-center rounded-lg bg-emerald-600">
						<BukuInLogo className="h-5 w-auto text-white" />
					</span>
					<span className="font-semibold">BUKU-IN</span>
				</Link>
				<div className="flex items-center gap-4">
					{isLoading ? (
						<>
							<Skeleton className="size-12 rounded-full" />
							<div className="min-w-0 flex-1">
								<Skeleton className="h-5 w-32" />
								<Skeleton className="mt-1 h-4 w-40" />
							</div>
						</>
					) : (
						<>
							<Avatar className="size-12 shrink-0">
								<AvatarImage
									alt="Avatar"
									src={user?.user.image || "/placeholder-user.jpg"}
								/>
								<AvatarFallback>{initials}</AvatarFallback>
							</Avatar>
							<div className="min-w-0 flex-1">
								<h2 className="truncate font-semibold">
									{user?.user.name || "Pengguna"}
								</h2>
								<p className="truncate text-sm text-muted-foreground">
									{user?.user.email || "-"}
								</p>
							</div>
						</>
					)}
				</div>
			</div>

			<ScrollArea className="min-h-0 flex-1">
				<div className="grid gap-1 p-3">
					{items.map((item) => (
						<Button
							key={item.url}
							asChild
							className="w-full justify-start gap-2"
							variant={pathname === item.url ? "secondary" : "ghost"}
						>
							<Link href={item.url} className="flex items-center gap-2">
								<item.icon className="size-4 shrink-0" />
								<span className="truncate">{item.title}</span>
							</Link>
						</Button>
					))}
					<Button size="sm" variant="outline" onClick={handleSignOut}>
						<LogOut className="mr-2 size-4" />
						Keluar
					</Button>
				</div>
			</ScrollArea>
		</div>
	);
}
