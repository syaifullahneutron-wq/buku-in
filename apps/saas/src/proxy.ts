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
	const url = request.nextUrl;
	const marketingUrl = env.NEXT_PUBLIC_MARKETING_URL;

	if (pathname === "/") {
		return withLocaleCookie(
			NextResponse.redirect(new URL(marketingUrl)),
			locale,
		);
	}

	if (isBanned && pathname === "/banned") {
		return withLocaleCookie(NextResponse.next(), locale);
	}

	if (
		pathname === "/onboarding" &&
		session?.user?.id &&
		session.user.hasOnboarded
	) {
		return withLocaleCookie(
			NextResponse.redirect(new URL("/dashboard", request.url)),
			locale,
		);
	}

	if (isBanned && pathname.startsWith("/dashboard")) {
		return withLocaleCookie(
			NextResponse.redirect(new URL("/banned", request.url)),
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
		(pathname.startsWith("/dashboard") ||
			pathname.startsWith("/onboarding") ||
			pathname.startsWith("/billing") ||
			pathname.startsWith("/profile") ||
			pathname.startsWith("/ai") ||
			pathname.startsWith("/storage") ||
			pathname.startsWith("/analytic") ||
			pathname.startsWith("/admin"))
	) {
		return withLocaleCookie(
			NextResponse.redirect(new URL(marketingUrl)),
			locale,
		);
	}

	if (
		pathname.startsWith("/dashboard") &&
		url.searchParams.get("billing") === "success"
	) {
		const requestHeaders = new Headers(request.headers);
		requestHeaders.set("x-billing-return", "1");
		return withLocaleCookie(
			NextResponse.next({
				request: { headers: requestHeaders },
			}),
			locale,
		);
	}

	return withLocaleCookie(NextResponse.next(), locale);
}

export const config = {
	matcher: ["/((?!favicon.ico|_next/static|_next/image|api/).*)"],
};
