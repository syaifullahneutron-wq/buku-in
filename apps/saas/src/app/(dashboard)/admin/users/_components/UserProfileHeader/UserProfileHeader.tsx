"use client";

import { Card, CardContent } from "@repo/ui/card";
import { Badge } from "@repo/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui/avatar";
import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { $Enums } from "@repo/database/enums";
import { useTranslations } from "next-intl";

type UserProfileHeaderProps = {
	user: UserProfile;
};

export function UserProfileHeader({ user }: UserProfileHeaderProps) {
	const t = useTranslations("admin");
	const initials = user.name
		.split(" ")
		.map((n) => n[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);

	return (
		<Card>
			<CardContent className="flex items-center gap-4">
				<Avatar className="size-16">
					<AvatarImage
						src={user.image ?? undefined}
						alt={user.name}
					/>
					<AvatarFallback>{initials}</AvatarFallback>
				</Avatar>
				<div className="flex flex-1 flex-col gap-2">
					<div className="flex items-center gap-2">
						<h2 className="text-2xl font-semibold">{user.name}</h2>
						<Badge
							variant={
								user.role === $Enums.Role.ADMIN
									? "default"
									: "secondary"
							}
						>
							{user.role}
						</Badge>
						{user.isBanned && (
							<Badge variant="destructive">
								{t("statusBanned")}
							</Badge>
						)}
					</div>
					<p className="text-muted-foreground">{user.email}</p>
				</div>
			</CardContent>
		</Card>
	);
}
