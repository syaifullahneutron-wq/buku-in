import type { Metadata } from "next";
import { ForgotPasswordPage } from "./_components/ForgotPasswordPage/ForgotPasswordPage";

export const metadata: Metadata = { title: "Lupa Kata Sandi" };

export default function Page() {
	return <ForgotPasswordPage />;
}