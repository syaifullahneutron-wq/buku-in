import { CarouselAutoScroll } from "./_components/CarouselAutoScroll/CarouselAutoScroll";
import { CTASection } from "./_components/CTASection/CTASection";
import { DemoSection } from "./_components/DemoSection/DemoSection";
import { FAQSection } from "./_components/FAQSection/FAQSection";
import { FeatureSectionGrid } from "./_components/FeatureSectionGrid/FeatureSectionGrid";
import { FeaturesSection } from "./_components/FeaturesSection/FeaturesSection";
import { FeaturesSectionSmall } from "./_components/FeaturesSectionSmall/FeaturesSectionSmall";
import { HeroSection } from "./_components/HeroSection/HeroSection";
import { PainSection } from "./_components/PainSection/PainSection";
import { PricingSection } from "./_components/PricingSection/PricingSection";
import { SocialProofSection } from "./_components/SocialProofSection/SocialProofSection";
import { SectionContainer } from "./_components/SectionContainer/SectionContainer";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

type PageProps = {
	params: Promise<{ locale: string }>;
};

export async function generateMetadata(): Promise<Metadata> {
	const t = await getTranslations("meta");
	return {
		title: t("homeTitle"),
		description: t("homeDescription"),
	};
}

export default async function Home({ params }: PageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	return (
		<>
			<HeroSection />

			<CarouselAutoScroll />

			<SectionContainer id="demo">
				<DemoSection />
			</SectionContainer>

			<SectionContainer id="pain" muted>
				<PainSection />
			</SectionContainer>

			<SectionContainer id="social-proof">
				<SocialProofSection />
			</SectionContainer>

			<CTASection />

			<SectionContainer id="features" muted>
				<FeaturesSection />
			</SectionContainer>

			<SectionContainer id="feature-grid">
				<FeatureSectionGrid />
			</SectionContainer>

			<SectionContainer id="features-small" muted>
				<FeaturesSectionSmall />
			</SectionContainer>

			<SectionContainer id="pricing">
				<PricingSection />
			</SectionContainer>

			<SectionContainer id="faq" muted>
				<FAQSection />
			</SectionContainer>

			<CTASection variant="closing" />
		</>
	);
}
