import type { Metadata } from "next";
import { ResetPasswordPage } from "./_components/ResetPasswordPage/ResetPasswordPage";

export const metadata: Metadata = { title: "Atur Kata Sandi" };

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ token?: string }>;
}) {
	const { token } = await searchParams;
	return <ResetPasswordPage token={token ?? ""} />;
}