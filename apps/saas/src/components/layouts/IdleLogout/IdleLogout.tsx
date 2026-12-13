"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSignOut } from "@/hooks/useSignOut";

// PRD 5.D: warn at 28 minutes idle, sign out at 30.
const IDLE_WARN_MS = 28 * 60 * 1000;
const IDLE_LOGOUT_MS = 30 * 60 * 1000;
const RESET_THROTTLE_MS = 5 * 1000;
const ACTIVITY_EVENTS = [
	"mousemove",
	"mousedown",
	"keydown",
	"scroll",
	"touchstart",
] as const;

export function IdleLogout() {
	const router = useRouter();
	const { mutateAsync: signOut } = useSignOut();

	useEffect(() => {
		let warnTimer: ReturnType<typeof setTimeout> | undefined;
		let logoutTimer: ReturnType<typeof setTimeout> | undefined;
		let lastReset = Date.now();

		function clearTimers() {
			if (warnTimer) clearTimeout(warnTimer);
			if (logoutTimer) clearTimeout(logoutTimer);
		}

		function start() {
			clearTimers();
			warnTimer = setTimeout(() => {
				toast.warning("Sesi akan berakhir karena tidak ada aktivitas.", {
					id: "idle-warning",
					duration: IDLE_LOGOUT_MS - IDLE_WARN_MS,
					action: { label: "Tetap Masuk", onClick: keepAlive },
				});
			}, IDLE_WARN_MS);
			logoutTimer = setTimeout(async () => {
				toast.dismiss("idle-warning");
				await signOut();
				router.replace("/sign-in");
			}, IDLE_LOGOUT_MS);
		}

		function keepAlive() {
			lastReset = Date.now();
			toast.dismiss("idle-warning");
			start();
		}

		function onActivity() {
			if (Date.now() - lastReset < RESET_THROTTLE_MS) return;
			keepAlive();
		}

		start();
		for (const event of ACTIVITY_EVENTS) {
			window.addEventListener(event, onActivity, { passive: true });
		}
		return () => {
			clearTimers();
			for (const event of ACTIVITY_EVENTS) {
				window.removeEventListener(event, onActivity);
			}
		};
	}, [router, signOut]);

	return null;
}