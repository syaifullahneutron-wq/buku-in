/**
 * In-memory fixed-window counter. `true` means the key is over its budget.
 *
 * shortcut: the budget lives in the process, so a multi-instance deploy gets
 * one budget per instance. Move to Redis when a global budget is required.
 */
export function createWindowLimiter(windowMs: number, max: number) {
	const buckets = new Map<string, { count: number; start: number }>();

	return (key: string) => {
		const now = Date.now();
		// Keeps the map bounded by keys that are actually still active.
		if (buckets.size > 5_000) {
			for (const [k, bucket] of buckets) {
				if (now - bucket.start >= windowMs) buckets.delete(k);
			}
		}
		const bucket = buckets.get(key);
		const fresh = !bucket || now - bucket.start >= windowMs;
		const count = fresh ? 1 : bucket.count + 1;
		buckets.set(key, {
			count,
			start: fresh ? now : bucket.start,
		});
		return count > max;
	};
}
