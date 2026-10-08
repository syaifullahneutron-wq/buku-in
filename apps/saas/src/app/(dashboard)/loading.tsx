import { Skeleton } from "@repo/ui/skeleton";

export default function DashboardLoading() {
	return (
		<div className="flex flex-col gap-4 p-4">
			<Skeleton className="h-9 w-48" />
			<Skeleton className="h-64 w-full" />
		</div>
	);
}
