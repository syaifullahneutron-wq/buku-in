import { cn } from "@repo/ui/cn";
import { CheckCircle2, XCircle } from "lucide-react";

type FeatureProps = {
	name: string;
	included: boolean;
};

export function Feature({ name, included }: FeatureProps) {
	return (
		<section className="flex items-center gap-2">
			{included ? (
				<CheckCircle2 className="text-success" size={20} />
			) : (
				<XCircle
					className="text-muted-foreground opacity-75"
					size={20}
				/>
			)}
			<p
				className={cn({
					"text-muted-foreground opacity-75": !included,
				})}
			>
				{name}
			</p>
		</section>
	);
}
