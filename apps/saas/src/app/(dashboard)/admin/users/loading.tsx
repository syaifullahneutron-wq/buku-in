import { Skeleton } from "@repo/ui/skeleton";

export default function AdminUsersLoading() {
	return (
		<div className="flex flex-col gap-4 p-4">
			<Skeleton className="h-9 w-56" />
			<Skeleton className="h-10 w-full max-w-md" />
			<Skeleton className="h-96 w-full" />
		</div>
	);
}
