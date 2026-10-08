import { Footer } from "../Footer/Footer";
import { Navbar } from "../Navbar/Navbar";
import { FeedbackWidget } from "@/components/feedback/FeedbackWidget/FeedbackWidget";

type LandingLayoutProps = {
	children: React.ReactNode;
};

export function LandingLayout({ children }: LandingLayoutProps) {
	return (
		<section>
			<Navbar />
			<main>{children}</main>
			<Footer />
			<FeedbackWidget />
		</section>
	);
}
