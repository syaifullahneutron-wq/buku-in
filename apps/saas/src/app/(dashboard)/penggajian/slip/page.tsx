import type { Metadata } from "next";
import { PayrollSlipPage } from "./_components/SlipPage/SlipPage";

export const metadata: Metadata = { title: "Slip Gaji" };

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ period?: string }>;
}) {
	const { period } = await searchParams;
	return <PayrollSlipPage periodId={period ?? ""} />;
}