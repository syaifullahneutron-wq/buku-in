"use client";

import type React from "react";
import { motion, useReducedMotion } from "motion/react";

type RevealProps = {
	children: React.ReactNode;
	className?: string;
	delay?: number;
};

// Motion-based entrance for cards/sections. Runs once per element and is
// disabled entirely for prefers-reduced-motion.
export function Reveal({ children, className, delay = 0 }: RevealProps) {
	const reduceMotion = useReducedMotion();

	return (
		<motion.div
			className={className}
			initial={reduceMotion ? false : { opacity: 0, y: 20 }}
			transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
			viewport={{ once: true, amount: 0.15 }}
			whileInView={{ opacity: 1, y: 0 }}
		>
			{children}
		</motion.div>
	);
}
