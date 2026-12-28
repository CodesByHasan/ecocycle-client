import { HeroSection } from "@/components/landing/HeroSection";
import { CategoriesSection, CtaSection, ServiceAreasSection } from "@/components/landing/DynamicSections";
import { AwarenessSection, FaqSection, HowItWorks, WhyChooseUs } from "@/components/landing/StaticSections";
import { Reveal } from "@/components/motion/Reveal";
import { pickupHref } from "@/lib/pickup";
import { loadAreas, loadCategories } from "@/lib/public-data";
import { getSessionUser } from "@/lib/session";

export default async function HomePage() {
  const [user, categories, areas] = await Promise.all([getSessionUser(), loadCategories(), loadAreas()]);
  const href = pickupHref(user);

  return (
    <>
      <HeroSection pickupHref={href} />
      <Reveal>
        <CategoriesSection categories={categories} />
      </Reveal>
      <Reveal>
        <WhyChooseUs />
      </Reveal>
      <Reveal>
        <HowItWorks />
      </Reveal>
      <Reveal>
        <AwarenessSection />
      </Reveal>
      <Reveal>
        <ServiceAreasSection areas={areas} />
      </Reveal>
      <Reveal>
        <FaqSection />
      </Reveal>
      <Reveal>
        <CtaSection pickupHref={href} signedIn={!!user} />
      </Reveal>
    </>
  );
}
