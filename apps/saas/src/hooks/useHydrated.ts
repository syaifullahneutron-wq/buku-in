"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * False while server rendering and hydrating, true after. Use it to keep the
 * first client render identical to the server output for session-dependent UI.
 */
export function useHydrated() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);
}
