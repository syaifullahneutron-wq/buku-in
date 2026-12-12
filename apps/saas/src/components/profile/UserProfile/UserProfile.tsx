"use client";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from "@repo/ui/dropdown-menu";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import { useSignOut } from "@/hooks/useSignOut";
import { useHydrated } from "@/hooks/useHydrated";
import { useUserContext } from "@/providers/userContext";
import { useTranslations } from "next-intl";

export function UserProfile({ mini }: { mini?: boolean }) {
	const t = useTranslations("nav");
	const router = useRouter();
	const { mutateAsync } = useSignOut();
	const { user, isLoading } = useUserContext();
	// Same reason as DashboardSideNav: the session is client-only, so the first
	// render must match the server (loading state) before showing user details.
	const hydrated = useHydrated();
	const loading = !hydrated || isLoading;

	const handleSignOut = async () => {
		await mutateAsync();
		router.push("/sign-in");
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild className="transition-all">
				<div
					className={`flex gap-2 justify-start items-center w-full rounded hover:cursor-pointer hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-sidebar-accent active:text-sidebar-accent-foreground ${
						mini ? "" : "px-4 pt-2 pb-3"
					}`}
				>
					<Avatar>
						{loading ? (
							<div className="flex items-center justify-center w-full h-full">
								<Loader2 className="h-4 w-4 animate-spin" />
							</div>
						) : (
							<>
								{user?.user.image ? (
									<AvatarImage
										src={user?.user.image}
										alt="User Avatar"
									/>
								) : (
									<AvatarFallback>
										{user?.user.name &&
											user?.user.name
												.charAt(0)
												.toUpperCase()}
									</AvatarFallback>
								)}
							</>
						)}
					</Avatar>
					{mini ? null : (
						<div className="flex items-center gap-2">
							<p className="font-medium text-md">
								{loading
									? t("loading")
									: user?.user.name || t("user")}
							</p>
							{loading && (
								<Loader2 className="h-3 w-3 animate-spin" />
							)}
						</div>
					)}
				</div>
			</DropdownMenuTrigger>
			<DropdownMenuContent className="w-56">
				<DropdownMenuLabel>{t("myAccount")}</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					<Link href="/profile">
						<DropdownMenuItem>
							{t("profile")}
							<DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
						</DropdownMenuItem>
					</Link>
					<Link href="/billing">
						<DropdownMenuItem>
							{t("billing")}
							<DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
						</DropdownMenuItem>
					</Link>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={handleSignOut}>
					{t("logOut")}
					<DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
