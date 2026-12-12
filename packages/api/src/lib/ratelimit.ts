const idToRequestCount = new Map<
	string,
	{ count: number; windowStart: number }
>();

// shortcut: counter disimpan di memori proses, jadi pada serverless multi-instance
// batasnya berlaku per instance. Pindah ke Redis saat butuh batas global.

// Keyed per limit type: a busy reader must not eat the WRITE quota.
const rateLimitKey = (type: RateLimitType, ip: string) => `${type}:${ip}`;

export const RateLimitConfig = {
	STRICT: {
		windowSize: 60 * 60 * 1000,
		maxRequests: 10,
	},
	WRITE: {
		windowSize: 60 * 60 * 1000,
		maxRequests: 100,
	},
	READ: {
		windowSize: 60 * 60 * 1000,
		maxRequests: 500,
	},
	SEARCH: {
		windowSize: 60 * 1000,
		maxRequests: 30,
	},
} as const;

export type RateLimitType = keyof typeof RateLimitConfig;

export const isRateLimited = (
	ip: string,
	type: RateLimitType = "READ",
): boolean => {
	const now = Date.now();
	const config = RateLimitConfig[type];
	const key = rateLimitKey(type, ip);
	const ipData = idToRequestCount.get(key);

	if (!ipData || now - ipData.windowStart > config.windowSize) {
		idToRequestCount.set(key, { count: 1, windowStart: now });
		return false;
	}

	if (ipData.count >= config.maxRequests) {
		return true;
	}

	ipData.count++;
	return false;
};

if (typeof setInterval !== "undefined") {
	setInterval(
		() => {
			const now = Date.now();
			const maxAge = Math.max(
				...Object.values(RateLimitConfig).map((c) => c.windowSize),
			);

			for (const [ip, data] of idToRequestCount.entries()) {
				if (now - data.windowStart > maxAge * 2) {
					idToRequestCount.delete(ip);
				}
			}
		},
		60 * 60 * 1000,
	);
}
