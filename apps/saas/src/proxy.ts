import { NextRequest, NextResponse } from "next/server";
import { auth } from "@repo/auth";
import { env } from "@repo/env";
import {
	isLocale,
	localeCookieName,
	localeFromAcceptLanguage,
	localeQueryParam,
	type Locale,
} from "@repo/i18n";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// Matches ownerOnly items in nav-items.ts.
const OWNER_ONLY_PATHS = [
	"/karyawan",
	"/absensi",
	"/penggajian",
	"/kategori",
	"/audit-log",
	"/backup",
	"/pengaturan",
	"/manajemen-admin",
];

function withLocaleCookie(response: NextResponse, locale: Locale) {
	response.cookies.set(localeCookieName, locale, {
		path: "/",
		maxAge: COOKIE_MAX_AGE,
		sameSite: "lax",
	});
	return response;
}

function resolveRequestLocale(request: NextRequest): Locale {
	const queryLocale = request.nextUrl.searchParams.get(localeQueryParam);
	if (isLocale(queryLocale)) return queryLocale;

	const cookieLocale = request.cookies.get(localeCookieName)?.value;
	if (isLocale(cookieLocale)) return cookieLocale;

	return localeFromAcceptLanguage(request.headers.get("accept-language"));
}

export async function proxy(request: NextRequest) {
	const locale = resolveRequestLocale(request);

	if (request.nextUrl.searchParams.has(localeQueryParam)) {
		const url = request.nextUrl.clone();
		url.searchParams.delete(localeQueryParam);
		return withLocaleCookie(NextResponse.redirect(url), locale);
	}

	const session = await auth.api.getSession({
		headers: request.headers,
	});
	const { pathname } = request.nextUrl;
	const isBanned = session?.user.isBanned;
	const marketingUrl = env.NEXT_PUBLIC_MARKETING_URL;

	if (pathname === "/") {
		// Only bounce to marketing when it is a different origin; pointing it at
		// the SaaS itself makes "/" redirect to "/" forever.
		const marketing = new URL(marketingUrl);
		if (marketing.origin !== request.nextUrl.origin) {
			return withLocaleCookie(NextResponse.redirect(marketing), locale);
		}
		return withLocaleCookie(
			NextResponse.redirect(new URL("/dashboard", request.url)),
			locale,
		);
	}

	if (isBanned && pathname === "/banned") {
		return withLocaleCookie(NextResponse.next(), locale);
	}

	if (isBanned && pathname.startsWith("/dashboard")) {
		return withLocaleCookie(
			NextResponse.redirect(new URL("/banned", request.url)),
			locale,
		);
	}

	// PRD 4.C: Admin must not reach Owner-only pages. The API already answers 403;
	// this stops the page shell from rendering at all.
	if (
		session &&
		session.user.appRole !== "OWNER" &&
		OWNER_ONLY_PATHS.some(
			(prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
		)
	) {
		return withLocaleCookie(
			NextResponse.redirect(new URL("/dashboard", request.url)),
			locale,
		);
	}

	if (session && !isBanned && ["/sign-in", "/sign-up"].includes(pathname)) {
		return withLocaleCookie(
			NextResponse.redirect(new URL("/dashboard", request.url)),
			locale,
		);
	}

	if (
		!session &&
		(pathname.startsWith("/dashboard") || pathname.startsWith("/profile"))
	) {
		// Same reason as "/": a marketing URL on this origin would loop.
		const marketing = new URL(marketingUrl);
		if (marketing.origin !== request.nextUrl.origin) {
			return withLocaleCookie(NextResponse.redirect(marketing), locale);
		}
		return withLocaleCookie(
			NextResponse.redirect(new URL("/sign-in", request.url)),
			locale,
		);
	}

	return withLocaleCookie(NextResponse.next(), locale);
}

export const config = {
	matcher: ["/((?!favicon.ico|_next/static|_next/image|api/).*)"],
};
