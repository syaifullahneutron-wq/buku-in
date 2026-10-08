import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@repo/ui/tooltip";

type StatsCardProps = {
	title: string;
	number: number;
	icon?: React.ReactNode;
	content: string;
};

export function StatsCard({ number, title, icon, content }: StatsCardProps) {
	return (
		<Card className="w-full flex-1 sm:min-w-0">
			<CardHeader className="flex min-w-0 flex-row items-center justify-between space-y-0 pb-2 sm:min-w-55">
				<CardTitle className="text-sm font-medium">{title}</CardTitle>
				<Tooltip>
					<TooltipTrigger asChild>{icon}</TooltipTrigger>
					<TooltipContent>{content}</TooltipContent>
				</Tooltip>
			</CardHeader>
			<CardContent>
				<div className="text-2xl font-bold">{number}</div>
			</CardContent>
		</Card>
	);
}
