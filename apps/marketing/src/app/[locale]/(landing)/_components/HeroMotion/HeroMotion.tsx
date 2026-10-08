"use client";

import { motion } from "framer-motion";

type HeroMotionProps = {
	children: React.ReactNode;
	className?: string;
	delay?: number;
};

export function HeroMotion({ children, className, delay = 0 }: HeroMotionProps) {
	return (
		<motion.div
			initial={{ opacity: 0, y: delay > 0 ? 40 : 24 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: delay > 0 ? 0.8 : 0.7, ease: "easeOut", delay }}
			className={className}
		>
			{children}
		</motion.div>
	);
}
