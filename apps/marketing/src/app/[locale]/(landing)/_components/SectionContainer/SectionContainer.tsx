import React from "react";

import { cn } from "@repo/ui/cn";
import { MotionReveal } from "../MotionReveal/MotionReveal";

type SectionContainerProps = {
	id: string;
	children: React.ReactNode;
	className?: string;
	muted?: boolean;
};

export function SectionContainer({
	id,
	children,
	className,
	muted,
}: SectionContainerProps) {
	return (
		<section
			id={id}
			className={cn(
				"py-20 sm:py-24 lg:py-32",
				muted && "bg-secondary/60",
				className,
			)}
		>
			<MotionReveal className="mx-auto max-w-6xl px-6 lg:px-8">
				{children}
			</MotionReveal>
		</section>
	);
}
