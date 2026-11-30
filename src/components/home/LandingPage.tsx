import { FAQSection } from "@/components/home/FAQSection/FAQSection";
import { FeatureShowcase } from "@/components/home/FeatureShowcase/FeatureShowcase";
import { FinalCTA } from "@/components/home/FinalCTA/FinalCTA";
import { HighlightsSection } from "@/components/home/HighlightsSection/HighlightsSection";
import { HowItWorks } from "@/components/home/HowItWorks/HowItWorks";
import { NewHeroSection } from "@/components/home/NewHeroSection/NewHeroSection";

/** The public landing page. Both `/` (canonical) and `/home` render it. */
export const LandingPage = () => {
  return (
    <>
      <NewHeroSection />
      <FeatureShowcase />
      <HighlightsSection />
      <HowItWorks />
      <FAQSection />
      <FinalCTA />
    </>
  );
};
