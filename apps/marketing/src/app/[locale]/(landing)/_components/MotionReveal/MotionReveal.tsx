"use client";

import { motion } from "framer-motion";

type MotionRevealProps = {
	children: React.ReactNode;
	className?: string;
	delay?: number;
};

export function MotionReveal({
	children,
	className,
	delay = 0,
}: MotionRevealProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: 24 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: "-80px" }}
			transition={{ duration: 0.7, ease: "easeOut", delay }}
			className={className}
		>
			{children}
		</motion.div>
	);
}
