import type { UserProfile } from "@/app/(dashboard)/admin/_types/admin.types";
import { UserProfileHeader } from "../UserProfileHeader/UserProfileHeader";
import { UserAccountInfo } from "../UserAccountInfo/UserAccountInfo";
import { UserBillingInfo } from "../UserBillingInfo/UserBillingInfo";
import { UserBansTable } from "../UserBansTable/UserBansTable";
import { UserPerformedBansTable } from "../UserPerformedBansTable/UserPerformedBansTable";
import { UserPerformedUnbansTable } from "../UserPerformedUnbansTable/UserPerformedUnbansTable";
import { UserDeleteZone } from "../UserDeleteZone/UserDeleteZone";

type UserProfileBodyProps = {
	user: UserProfile;
};

export function UserProfileBody({ user }: UserProfileBodyProps) {
	return (
		<section className="flex flex-col gap-4 px-4 pb-4">
			<UserProfileHeader user={user} />
			<UserAccountInfo user={user} />
			{user.subscription && (
				<UserBillingInfo subscription={user.subscription} />
			)}
			<UserBansTable bans={user.bans} isBanned={user.isBanned} />
			{user.performedBans.length > 0 && (
				<UserPerformedBansTable performedBans={user.performedBans} />
			)}
			{user.performedUnbans.length > 0 && (
				<UserPerformedUnbansTable
					performedUnbans={user.performedUnbans}
				/>
			)}
			<UserDeleteZone userEmail={user.email} userId={user.id} />
		</section>
	);
}
