"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { formatRupiah } from "@/lib/format";

type AnimatedRupiahProps = {
	value?: number | null;
	className?: string;
	testId?: string;
};

// Count-up on first paint: the visible number starts at zero (or at the value it
// was interrupted on, e.g. after a refetch) and lands on the real amount fast.
// Reduced motion shows the final value immediately.
export function AnimatedRupiah({
	value,
	className,
	testId,
}: AnimatedRupiahProps) {
	const reduceMotion = useReducedMotion();
	const target = value ?? 0;
	const [display, setDisplay] = useState(0);
	// Tracks the last painted value outside React so a StrictMode double-effect
	// still animates from zero instead of short-circuiting at the target.
	const current = useRef(0);

	useEffect(() => {
		if (reduceMotion) return;
		const controls = animate(current.current, target, {
			duration: 0.6,
			ease: [0.22, 1, 0.36, 1],
			onUpdate: (latest) => {
				current.current = latest;
				setDisplay(latest);
			},
		});
		return () => controls.stop();
	}, [target, reduceMotion]);

	return (
		<span
			className={className}
			data-animating={!reduceMotion && display !== target ? "true" : undefined}
			data-testid={testId}
		>
			{formatRupiah(reduceMotion ? target : Math.round(display))}
		</span>
	);
}
