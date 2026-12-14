"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// useLayoutEffect on the client only: it hides the words before the first paint
// so they never flash in the visible position before the reveal starts.
const useIsomorphicLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

type WordRevealProps = {
	text: string;
	className?: string;
};

// PRD UI: reveal each word as the heading enters the viewport. Words stay real
// text nodes so the accessible name is unchanged, and reduced-motion users get
// the text immediately.
export function WordReveal({ text, className }: WordRevealProps) {
	const ref = useRef<HTMLSpanElement>(null);

	useIsomorphicLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

		// gsap.context keeps the inline styles and ScrollTrigger tied to this
		// element, so a StrictMode double-mount restores the words instead of
		// leaving them translated out of view.
		const ctx = gsap.context(() => {
			const words = gsap.utils.toArray<HTMLElement>("[data-word]", el);
			if (words.length === 0) return;

			const tween = gsap.fromTo(
				words,
				{ yPercent: 120, opacity: 0 },
				{
					yPercent: 0,
					opacity: 1,
					duration: 0.65,
					ease: "power3.out",
					stagger: 0.055,
				},
			);

			// Above the fold: play right away. Below it: wait for the scroll.
			if (el.getBoundingClientRect().top > window.innerHeight * 0.9) {
				tween.pause();
				ScrollTrigger.create({
					animation: tween,
					once: true,
					start: "top 90%",
					trigger: el,
				});
			}
		}, el);

		return () => ctx.revert();
	}, [text]);

	const words = text.split(" ");

	return (
		<span className={className} ref={ref}>
			{words.map((word, index) => (
				<Fragment key={`${word}-${index}`}>
					<span className="-mb-[0.16em] inline-block overflow-hidden pb-[0.16em] align-bottom">
						<span className="inline-block will-change-transform" data-word>
							{word}
						</span>
					</span>
					{index < words.length - 1 ? " " : null}
				</Fragment>
			))}
		</span>
	);
}
