import { defineRouting } from "next-intl/routing";

import {
	defaultLocale,
	localeCookieName,
	locales,
} from "./config";

const localeCookie = {
	name: localeCookieName,
	maxAge: 60 * 60 * 24 * 365,
};

export const marketingRouting = defineRouting({
	locales,
	defaultLocale,
	localePrefix: "always",
	localeCookie,
});

export const saasRouting = defineRouting({
	locales,
	defaultLocale,
	localePrefix: "never",
	localeCookie,
});
