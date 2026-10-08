import { Skeleton } from "@repo/ui/skeleton";

export default function AdminLoading() {
	return (
		<div className="flex flex-col gap-4 p-4">
			<Skeleton className="h-24 w-full" />
			<div className="flex flex-col gap-4 sm:flex-row">
				<Skeleton className="h-28 flex-1" />
				<Skeleton className="h-28 flex-1" />
				<Skeleton className="h-28 flex-1" />
			</div>
			<div className="flex flex-col gap-4 lg:flex-row">
				<Skeleton className="h-64 flex-1" />
				<Skeleton className="h-64 flex-1" />
			</div>
		</div>
	);
}
