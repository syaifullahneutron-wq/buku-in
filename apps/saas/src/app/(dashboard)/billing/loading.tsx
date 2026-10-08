import { Skeleton } from "@repo/ui/skeleton";

export default function BillingLoading() {
	return (
		<div className="flex flex-col gap-4 p-4">
			<Skeleton className="h-9 w-40" />
			<Skeleton className="h-72 w-full" />
		</div>
	);
}
